import { FeedItem } from "@/lib/types";
import Card from "./ui/Card";
import Stars from "./ui/Stars";
import Image from "next/image";

interface FeedProps {
  items: FeedItem[];
}

export default function Feed({ items }: FeedProps) {
  return (
    <div className="space-y-4 p-6">
      {items.map((item) => (
        <Card key={item.id}>
          {item.kind === "news" ? (
            <div className="flex items-start gap-3">
              <div className="text-xl">📰</div>
              <div>
                <div className="font-medium">{item.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.source}</div>
              </div>
            </div>
          ) : (
            <div className="flex gap-3">
              {item.avatar ? (
                <Image
                  src={item.avatar}
                  alt={item.who || "User"}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 dark:from-slate-600 dark:to-slate-700 grid place-items-center flex-shrink-0 ring-2 ring-slate-200 dark:ring-slate-700">
                  <span className="text-lg">🙂</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium">{item.who}</span>
                  {item.stars !== undefined && <Stars value={item.stars} />}
                </div>
                {item.album && (
                  <div className="flex gap-3 mt-2">
                    <Image
                      src={item.album.art}
                      alt={`${item.album.title} cover`}
                      width={80}
                      height={80}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-medium truncate">{item.album.title}</div>
                      <div className="text-sm text-slate-500 dark:text-slate-400 truncate">{item.album.artist}</div>
                      {item.note && <p className="text-sm mt-1 break-words">{item.note}</p>}
                      {item.when && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.when}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

