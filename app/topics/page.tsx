import { Breadcrumbs } from "@/components/Breadcrumbs";
import TopicGrid from "@/components/TopicGrid";
import { getTopicsWithCounts } from "@/lib/content/topics";

export default function TopicsPage() {
  const topics = getTopicsWithCounts("ftt");

  return (
    <div className="py-8">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Topics" }]}
      />
      <h1 className="text-3xl font-semibold text-zinc-950">
        Final Theory Test Topics
      </h1>
      <p className="text-base text-zinc-500 mt-2">
        Review a topic, then test your knowledge.
      </p>
      <TopicGrid topics={topics} />
    </div>
  );
}
