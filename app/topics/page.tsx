import { Breadcrumbs } from "@/components/Breadcrumbs";
import TopicGrid from "@/components/TopicGrid";
import { getTopicsWithCounts } from "@/lib/db/queries/topics";

export default async function TopicsPage() {
  const topics = await getTopicsWithCounts();

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Topics" }]}
      />
      <h1 className="text-3xl font-semibold text-zinc-950">All Topics</h1>
      <p className="text-base text-zinc-500 mt-2">
        Select a topic to study or test your knowledge.
      </p>
      <TopicGrid topics={topics} />
    </div>
  );
}
