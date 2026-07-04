import Link from "next/link";

type ComingSoonProps = {
  featureName: string;
  backHref: string;
  backLabel: string;
};

export default function ComingSoon({
  featureName,
  backHref,
  backLabel,
}: ComingSoonProps) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-4xl flex-col items-center justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
        Coming Soon
      </h1>
      <p className="mt-4 max-w-md text-center text-base text-zinc-500 dark:text-zinc-400">
        {featureName} is being prepared and will be available in a future
        update.
      </p>
      <Link
        href={backHref}
        className="mt-8 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
      >
        {backLabel}
      </Link>
    </div>
  );
}
