import Link from "next/link";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";

export default function BttPage() {
  return (
    <div className="mx-auto max-w-2xl py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "BTT" }]} />
      <p className="text-sm font-medium text-zinc-500">Basic Theory Test</p>
      <h1 className="mt-2 text-3xl font-semibold text-zinc-950 text-balance">
        Prepare for the Singapore BTT
      </h1>
      <p className="mt-3 max-w-xl text-base text-zinc-600">
        Build confidence with six supplied practice papers. Questions with road
        signs or diagrams include the original visual reference.
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <Button
          className="w-full sm:w-auto"
          render={<Link href="/btt/topics" />}
          nativeButton={false}
        >
          Browse Practice Papers
        </Button>
        <Button
          className="w-full sm:w-auto"
          render={<Link href="/btt/exam" />}
          nativeButton={false}
          variant="outline"
        >
          Take a BTT Mock Exam
        </Button>
      </div>
    </div>
  );
}
