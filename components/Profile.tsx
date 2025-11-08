import { Review } from "@/lib/types";
import { CATALOG, formatDate } from "@/lib/data";
import Card from "./ui/Card";
import Stars from "./ui/Stars";
import Image from "next/image";

interface ProfileProps {
  reviews: Review[];
}

export default function Profile({ reviews }: ProfileProps) {
  return (
    <div className="space-y-3 p-6">
      <Card>
        <h2 className="text-lg font-semibold">My Reviews</h2>
      </Card>
      {reviews.length === 0 && (
        <Card>
          <p className="text-sm text-slate-500 dark:text-slate-400">No reviews yet.</p>
        </Card>
      )}
      {reviews.map((review) => {
        const album = CATALOG.find((a) => a.id === review.albumId);
        if (!album) return null;

        return (
          <Card key={review.id}>
            <div className="flex gap-3">
              <Image
                src={album.art}
                alt={`${album.title} cover`}
                width={64}
                height={64}
                className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="font-medium">{album.title}</div>
                  <span className="text-sm text-slate-500 dark:text-slate-400">{album.artist}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">• {formatDate(review.createdAt)}</span>
                </div>
                <div className="mt-1">
                  <Stars value={review.stars} />
                </div>
                {review.note && <p className="text-sm mt-1 break-words">{review.note}</p>}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

