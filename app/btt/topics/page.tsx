import { Breadcrumbs } from "@/components/Breadcrumbs";
import TopicGrid from "@/components/TopicGrid";
import { getTopicsWithCounts } from "@/lib/content/topics";

export default function BttTopicsPage() {
  const topics = getTopicsWithCounts("btt");

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Basic Theory Test", href: "/btt" },
          { label: "Practice papers" },
        ]}
      />
      <h1 className="text-3xl font-semibold text-zinc-950">
        BTT Practice Papers
      </h1>
      <p className="mt-2 text-base text-zinc-500">
        Choose a paper to practise all of its supplied questions.
      </p>
      <TopicGrid topics={topics} />
    </div>
  );
}
