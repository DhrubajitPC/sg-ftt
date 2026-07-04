import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-4xl flex-col items-center justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
        Topic Not Found
      </h1>
      <p className="mt-4 text-base text-zinc-500 dark:text-zinc-400">
        The topic you are looking for does not exist.
      </p>
      <Link
        href="/topics"
        className="mt-8 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
      >
        Browse All Topics
      </Link>
    </div>
  );
}
