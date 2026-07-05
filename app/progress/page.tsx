import { getProgressStats } from "@/lib/db/queries/progress";
import Link from "next/link";

export default async function ProgressPage() {
  const stats = await getProgressStats();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-6 text-sm text-zinc-500">
        <Link href="/" className="hover:text-zinc-700">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900 font-medium">Progress</span>
      </nav>
      <h1 className="text-2xl font-semibold text-zinc-950 mb-6">
        Your Progress
      </h1>
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center">
          <p className="text-2xl font-bold text-zinc-950">
            {stats.totalQuestions}
          </p>
          <p className="text-sm text-zinc-500">Questions Answered</p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center">
          <p className="text-2xl font-bold text-emerald-600">
            {stats.totalCorrect}
          </p>
          <p className="text-sm text-zinc-500">Correct</p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-4 text-center">
          <p className="text-2xl font-bold text-zinc-950">
            {stats.totalQuestions > 0
              ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
              : 0}
            %
          </p>
          <p className="text-sm text-zinc-500">Overall Accuracy</p>
        </div>
      </div>
      <h2 className="text-xl font-semibold text-zinc-950 mb-4">
        Topics by Accuracy
      </h2>
      {stats.topicStats.length === 0 ? (
        <p className="text-zinc-500">
          No quiz data yet. Take a quiz to see your progress!
        </p>
      ) : (
        <div className="space-y-3">
          {stats.topicStats.map((t) => (
            <Link
              key={t.slug}
              href={`/topics/${t.slug}`}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white p-4 hover:border-blue-300 transition-colors"
            >
              <div>
                <p className="font-medium text-zinc-950">{t.name}</p>
                <p className="text-sm text-zinc-500">
                  {t.correct}/{t.total} correct
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`text-lg font-bold ${t.accuracy >= 70 ? "text-emerald-600" : t.accuracy >= 40 ? "text-amber-600" : "text-red-600"}`}
                >
                  {t.accuracy}%
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
