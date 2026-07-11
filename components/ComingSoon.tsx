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
    <div className="flex min-h-[50vh] flex-col items-center justify-center py-8">
      <h1 className="text-3xl font-semibold text-zinc-950">Coming Soon</h1>
      <p className="mt-4 max-w-md text-center text-base text-zinc-500">
        {featureName} is being prepared and will be available in a future
        update.
      </p>
      <Link
        href={backHref}
        className="mt-8 text-sm font-medium text-primary hover:underline"
      >
        {backLabel}
      </Link>
    </div>
  );
}
