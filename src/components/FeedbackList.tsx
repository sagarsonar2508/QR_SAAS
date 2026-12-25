import { Star } from "lucide-react";
import LocalTime from "@/components/LocalTime";

type Entry = { id: number; rating: number; comment: string | null; createdAt: Date };

export default function FeedbackList({ entries, empty }: { entries: Entry[]; empty: string }) {
  const average = entries.length ? entries.reduce((s, f) => s + f.rating, 0) / entries.length : 0;
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">What people said</h2>
        {entries.length > 0 && (
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" /> {average.toFixed(1)} out of 5
          </span>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="text-gray-600">{empty}</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {entries.map((f) => (
            <li key={f.id} className="py-4">
              <div className="flex items-center justify-between gap-3">
                <span role="img" aria-label={`${f.rating} out of 5 stars`} className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`h-5 w-5 ${f.rating >= n ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />
                  ))}
                </span>
                <span className="text-sm text-gray-500">
                  <LocalTime iso={f.createdAt.toISOString()} />
                </span>
              </div>
              {f.comment && <p className="mt-2">{f.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
