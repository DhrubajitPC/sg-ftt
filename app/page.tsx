import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col justify-center py-8">
      <p className="text-sm font-medium text-zinc-500">
        Singapore theory tests
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-zinc-950 text-balance">
        Study for the theory test you are taking
      </h1>
      <p className="mt-3 max-w-xl text-base text-zinc-600">
        Choose Basic Theory Test or Final Theory Test practice. Your results
        stay together in one progress view.
      </p>

      <div className="mt-10 divide-y divide-zinc-200 border-y border-zinc-200">
        <section className="py-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <div>
            <h2 className="text-xl font-semibold text-zinc-950">
              Basic Theory Test
            </h2>
            <p className="mt-1 max-w-lg text-base text-zinc-600">
              Work through six BTT practice papers, including road signs and
              scenario visuals.
            </p>
          </div>
          <Button
            className="mt-4 w-full sm:mt-0 sm:w-auto"
            render={<Link href="/btt" />}
            nativeButton={false}
          >
            Study BTT
          </Button>
        </section>

        <section className="py-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <div>
            <h2 className="text-xl font-semibold text-zinc-950">
              Final Theory Test
            </h2>
            <p className="mt-1 max-w-lg text-base text-zinc-600">
              Review FTT topics and flashcards, then take a topic quiz or mock
              exam.
            </p>
          </div>
          <Button
            className="mt-4 w-full sm:mt-0 sm:w-auto"
            render={<Link href="/topics" />}
            nativeButton={false}
            variant="outline"
          >
            Study FTT
          </Button>
        </section>
      </div>

      <Link
        href="/progress"
        className="mt-8 w-fit text-sm font-medium text-primary hover:underline"
      >
        View your progress →
      </Link>
    </div>
  );
}
