import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center py-8">
      <h1 className="text-3xl font-semibold text-zinc-950">Topic Not Found</h1>
      <p className="mt-4 text-base text-zinc-500">
        The topic you are looking for does not exist.
      </p>
      <Link
        href="/topics"
        className="mt-8 text-sm font-medium text-primary hover:underline"
      >
        Browse All Topics
      </Link>
    </div>
  );
}
