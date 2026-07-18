import { NotebookText } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function TopicActions({
  slug,
  questionCount,
  flashcardCount = 1,
}: {
  slug: string;
  questionCount: number;
  flashcardCount?: number;
}) {
  const hasStudyMaterial = flashcardCount > 0;

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
      {hasStudyMaterial && (
        <>
          <Button
            variant="outline"
            render={<Link href={`/topics/${slug}/flashcards`} />}
            nativeButton={false}
            className="w-full min-h-11 sm:w-auto sm:min-h-0"
          >
            Study Flashcards
          </Button>
          <Button
            variant="outline"
            render={<Link href={`/topics/${slug}/learn`} />}
            nativeButton={false}
            className="w-full min-h-11 sm:w-auto sm:min-h-0"
          >
            <NotebookText aria-hidden="true" className="h-4 w-4" />
            Study notes
          </Button>
        </>
      )}
      <Button
        render={<Link href={`/topics/${slug}/quiz`} />}
        nativeButton={false}
        className="w-full min-h-11 sm:w-auto sm:min-h-0"
      >
        Take Quiz
      </Button>
      {questionCount > 10 && (
        <Button
          variant="outline"
          render={<Link href={`/topics/${slug}/quiz?length=full`} />}
          nativeButton={false}
          className="w-full min-h-11 sm:w-auto sm:min-h-0"
        >
          Full quiz · all {questionCount} questions
        </Button>
      )}
    </div>
  );
}
