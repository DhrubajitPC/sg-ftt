/**
 * Imports the supplied BTT practice-paper captures into the static content
 * layer. The captures contain the question, choices and a highlighted answer;
 * this script OCRs the text, reads that highlight to identify the answer, and
 * only publishes cropped reference graphics (never the answer highlight).
 *
 * Run with: pnpm content:btt
 */

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { basename, join, relative, resolve } from "node:path";

type SignalStats = {
  yAverage: number;
  saturationAverage: number;
};

type TesseractWord = {
  left: number;
  top: number;
  text: string;
};

type SeedOption = {
  letter: string;
  text: string;
  isCorrect: boolean;
  imageRef?: string;
};

type SeedQuestion = {
  slug: string;
  topicSlug: string;
  stem: string;
  imageRef?: string;
  options: SeedOption[];
};

const ROOT = process.cwd();
const RAW_ROOT = resolve(ROOT, "content/raw/BTT");
const PUBLIC_ROOT = resolve(ROOT, "public/questions");
const OUTPUT_FILE = resolve(ROOT, "content/seed/btt-questions.json");

const OPTION_ROWS = [268, 335, 403] as const;
const OPTION_LETTERS = ["A", "B", "C"] as const;

function command(commandName: string, args: string[]): string {
  return execFileSync(commandName, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function escapeForFilter(input: string): string {
  return input.replaceAll("\\", "\\\\").replaceAll("'", "\\'");
}

function signalStats(
  input: string,
  crop: { width: number; height: number; x: number; y: number },
): SignalStats {
  const filter = `movie='${escapeForFilter(input)}',crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},signalstats`;
  const output = command("ffprobe", [
    "-v",
    "error",
    "-f",
    "lavfi",
    "-i",
    filter,
    "-show_entries",
    "frame_tags=lavfi.signalstats.YAVG,lavfi.signalstats.SATAVG",
    "-of",
    "default=noprint_wrappers=1",
  ]);

  const yAverage = Number(output.match(/YAVG=([\d.]+)/)?.[1] ?? Number.NaN);
  const saturationAverage = Number(
    output.match(/SATAVG=([\d.]+)/)?.[1] ?? Number.NaN,
  );

  if (!Number.isFinite(yAverage) || !Number.isFinite(saturationAverage)) {
    throw new Error(`Unable to read image statistics for ${input}`);
  }

  return { yAverage, saturationAverage };
}

function cropImage(
  source: string,
  output: string,
  crop: { width: number; height: number; x: number; y: number },
): void {
  mkdirSync(resolve(output, ".."), { recursive: true });
  command("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    source,
    "-vf",
    `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}`,
    "-frames:v",
    "1",
    output,
  ]);
}

function getWords(source: string): TesseractWord[] {
  const tsv = command("tesseract", [source, "stdout", "--psm", "3", "tsv"]);

  return tsv
    .split("\n")
    .slice(1)
    .flatMap((line) => {
      const fields = line.split("\t");
      if (fields.length < 12 || fields[0] !== "5") return [];

      const text = fields.slice(11).join("\t").trim();
      const confidence = Number(fields[10]);
      if (!text || confidence < 10) return [];

      return [
        {
          left: Number(fields[6]),
          top: Number(fields[7]),
          text,
        },
      ];
    });
}

function sentence(words: TesseractWord[]): string {
  const lines: TesseractWord[][] = [];

  for (const word of words.sort((a, b) => a.top - b.top || a.left - b.left)) {
    const lastLine = lines.at(-1);
    const lastLineTop = lastLine?.[0]?.top;

    // Tesseract reports slightly different top values for words on the same
    // visual baseline. Grouping them before ordering by x preserves natural
    // sentence order (for example, "This sign means that").
    if (lastLine && lastLineTop !== undefined && word.top - lastLineTop <= 9) {
      lastLine.push(word);
    } else {
      lines.push([word]);
    }
  }

  return lines
    .map((line) =>
      line
        .sort((a, b) => a.left - b.left)
        .map((word) => word.text)
        .join(" "),
    )
    .join(" ")
    .replace(/\s+([,.;:?!])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function optionText(words: TesseractWord[], letter: string): string {
  const text = sentence(words)
    .replace(new RegExp(`\\s*\\(${letter}[^)]*\\)`, "gi"), "")
    .trim();

  // A sign-only option may OCR as a symbol such as ©. The supplied option
  // crop is the meaningful content in that case, and this fallback keeps the
  // option accessible to screen readers.
  return /[\p{L}\p{N}]/u.test(text) ? text : "See reference image.";
}

function sourceImageName(source: string): string {
  return basename(source).replace(" - too small", "");
}

function outputImageRef(source: string, suffix = ""): string {
  const sourcePath = relative(RAW_ROOT, source);
  const folder = sourcePath.split("/").slice(0, -1).join("/");
  const name = sourceImageName(source).replace(/\.jpg$/i, suffix + ".jpg");
  return join("BTT", folder, name).split("\\").join("/");
}

function outputImagePath(imageRef: string): string {
  return resolve(PUBLIC_ROOT, imageRef);
}

function readQuestionText(
  source: string,
): Pick<SeedQuestion, "stem" | "options"> {
  const words = getWords(source);
  const stem = sentence(
    words.filter((word) => word.left < 590 && word.top >= 70 && word.top < 210),
  );

  if (!stem) {
    throw new Error(`Could not read question stem from ${source}`);
  }

  return {
    stem,
    options: OPTION_ROWS.map((rowY, index) => {
      const letter = OPTION_LETTERS[index];
      const rowWords = words.filter(
        (word) => word.left < 769 && word.top >= rowY && word.top < rowY + 64,
      );

      return {
        letter,
        text: optionText(rowWords, letter),
        isCorrect: false,
      };
    }),
  };
}

function importQuestion(source: string, testNumber: number): SeedQuestion {
  const { stem, options: textOptions } = readQuestionText(source);

  const correctIndex = OPTION_ROWS.findIndex((rowY) => {
    const stats = signalStats(source, {
      width: 116,
      height: 62,
      x: 770,
      y: rowY,
    });
    return stats.saturationAverage > 20;
  });

  if (correctIndex < 0) {
    throw new Error(`Could not identify the correct option in ${source}`);
  }

  const options = OPTION_ROWS.map((rowY, index) => {
    const letter = OPTION_LETTERS[index];
    const visualStats = signalStats(source, {
      width: 150,
      height: 62,
      x: 45,
      y: rowY,
    });
    const hasReferenceVisual = visualStats.saturationAverage > 7.5;
    const imageRef = hasReferenceVisual
      ? outputImageRef(source, `_option_${letter}`)
      : undefined;

    if (imageRef) {
      cropImage(source, outputImagePath(imageRef), {
        width: 150,
        height: 62,
        x: 45,
        y: rowY,
      });
    }

    return {
      letter,
      text: textOptions[index].text,
      isCorrect: index === correctIndex,
      ...(imageRef ? { imageRef } : {}),
    };
  });

  const mainVisualStats = signalStats(source, {
    width: 288,
    height: 248,
    x: 599,
    y: 14,
  });
  const hasMainVisual =
    mainVisualStats.yAverage < 225 || mainVisualStats.saturationAverage > 8;
  const imageRef = hasMainVisual ? outputImageRef(source) : undefined;

  if (imageRef) {
    cropImage(source, outputImagePath(imageRef), {
      width: 288,
      height: 248,
      x: 599,
      y: 14,
    });
  }

  const questionNumber = source.match(/_Q(\d+)/)?.[1];
  if (!questionNumber) {
    throw new Error(`Could not determine question number from ${source}`);
  }

  return {
    slug: `btt_p${testNumber}_q${questionNumber}`,
    topicSlug: `btt-practice-test-${testNumber}`,
    stem,
    ...(imageRef ? { imageRef } : {}),
    options,
  };
}

function sourceForQuestion(slug: string): string {
  const match = slug.match(/^btt_p(\d+)_q(\d+)$/);
  if (!match) throw new Error(`Unexpected BTT question slug: ${slug}`);

  const [, test, question] = match;
  const directory = join(RAW_ROOT, `BTT Test ${test}`);
  const questionSuffix = `_Q${question.padStart(2, "0")}`;
  const source = readdirSync(directory).find(
    (file) =>
      file.startsWith(`BTT_E_P${test}${questionSuffix}`) &&
      file.endsWith(".jpg"),
  );

  if (!source) throw new Error(`No source capture found for ${slug}`);
  return join(directory, source);
}

function refreshTextOnly(): void {
  const seed = JSON.parse(readFileSync(OUTPUT_FILE, "utf8")) as {
    topics: [];
    flashcards: [];
    questions: SeedQuestion[];
  };

  for (const question of seed.questions) {
    const refreshed = readQuestionText(sourceForQuestion(question.slug));
    question.stem = refreshed.stem;
    question.options = question.options.map((option, index) => ({
      ...option,
      text: refreshed.options[index].text,
    }));
  }

  writeFileSync(OUTPUT_FILE, `${JSON.stringify(seed, null, 2)}\n`);
  console.log(`Refreshed OCR text for ${seed.questions.length} BTT questions`);
}

function questionFiles(directory: string): string[] {
  return readdirSync(directory)
    .filter((file) => file.toLowerCase().endsWith(".jpg"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => join(directory, file));
}

function main(): void {
  if (!existsSync(RAW_ROOT)) {
    throw new Error(`BTT source folder not found: ${RAW_ROOT}`);
  }

  if (process.argv.includes("--text-only")) {
    refreshTextOnly();
    return;
  }

  const questions: SeedQuestion[] = [];

  for (let testNumber = 1; testNumber <= 6; testNumber++) {
    const testDirectory = join(RAW_ROOT, `BTT Test ${testNumber}`);
    const files = questionFiles(testDirectory);
    console.log(`Importing BTT Test ${testNumber}: ${files.length} captures`);
    questions.push(...files.map((file) => importQuestion(file, testNumber)));
  }

  const duplicateSlugs = questions.filter(
    (question, index) =>
      questions.findIndex((candidate) => candidate.slug === question.slug) !==
      index,
  );
  if (duplicateSlugs.length > 0) {
    throw new Error(`Duplicate BTT question slug: ${duplicateSlugs[0].slug}`);
  }

  const seed = { topics: [], flashcards: [], questions };
  writeFileSync(OUTPUT_FILE, `${JSON.stringify(seed, null, 2)}\n`);

  console.log(`Wrote ${questions.length} BTT questions to ${OUTPUT_FILE}`);
}

main();
