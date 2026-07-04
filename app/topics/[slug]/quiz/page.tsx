import ComingSoon from "@/components/ComingSoon";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <ComingSoon
      featureName="Topic quizzes"
      backHref={`/topics/${slug}`}
      backLabel="Back to topic"
    />
  );
}
