import ComingSoon from "@/components/ComingSoon";

export default async function FlashcardsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <ComingSoon
      featureName="Flashcard study"
      backHref={`/topics/${slug}`}
      backLabel="Back to topic"
    />
  );
}
