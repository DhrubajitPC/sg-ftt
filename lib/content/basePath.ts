/**
 * lib/content/basePath.ts
 *
 * Single source of truth for the app's base path, used to prefix plain
 * <img> src attributes so they resolve correctly on GitHub Pages (RESEARCH.md
 * Pitfall 3 — next/link and useRouter auto-apply basePath, but plain <img>
 * does not).
 *
 * NEXT_PUBLIC_BASE_PATH is set to "/sg-ftt" in next.config.ts `env` (Task 2)
 * for the GitHub Pages build, and defaults to "" for local dev.
 */

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Build the src for a question reference image, prefixed with BASE_PATH. */
export function questionImageSrc(imageRef: string): string {
  return `${BASE_PATH}/questions/${imageRef}`;
}
