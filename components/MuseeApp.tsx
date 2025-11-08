"use client";

import { useState, useMemo, useEffect } from "react";
import { Database, Review, FeedItem } from "@/lib/types";
import { CATALOG, NEWS, FRIENDS, formatDate } from "@/lib/data";
import Sidebar from "./Sidebar";
import Feed from "./Feed";
import Profile from "./Profile";
import AddReviewModal from "./AddReviewModal";
import Card from "./ui/Card";

const LS_KEY = "musee_v4_local";

const loadDB = (): Database => {
  if (typeof window === "undefined") {
    return { theme: "light", reviews: [] };
  }
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : { theme: "light", reviews: [] };
  } catch {
    return { theme: "light", reviews: [] };
  }
};

const saveDB = (db: Database): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_KEY, JSON.stringify(db));
};

export default function MuseeApp() {
  // Start with default state to match server render
  const [db, setDb] = useState<Database>({ theme: "light", reviews: [] });
  const [tab, setTab] = useState("feed");
  const [showAdd, setShowAdd] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Load from localStorage only after mount (client-side only)
  useEffect(() => {
    setMounted(true);
    const loadedDb = loadDB();
    setDb(loadedDb);
    document.documentElement.classList.toggle("dark", loadedDb.theme === "dark");
  }, []);

  useEffect(() => {
    if (mounted) {
      document.documentElement.classList.toggle("dark", db.theme === "dark");
      saveDB(db);
    }
  }, [db, mounted]);

  const myReviews = useMemo(() => {
    return db.reviews.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [db.reviews]);

  const feedItems = useMemo((): FeedItem[] => {
    const news = NEWS.map((n) => ({
      kind: "news" as const,
      id: n.id,
      title: n.title,
      source: n.source,
    }));

    const friends = FRIENDS.map((f) => ({
      kind: "friend" as const,
      id: `fr_${f.id}`,
      who: f.name,
      avatar: f.avatar,
      album: CATALOG.find((a) => a.id === f.albumId),
      stars: f.stars,
      note: f.note,
    }));

    const mine = myReviews.map((r) => ({
      kind: "me" as const,
      id: `me_${r.id}`,
      who: "You",
      avatar: null,
      album: CATALOG.find((a) => a.id === r.albumId),
      stars: r.stars,
      note: r.note,
      when: formatDate(r.createdAt),
    }));

    return [...news, ...friends, ...mine];
  }, [myReviews]);

  function addReview({ albumId, stars, note }: { albumId: string; stars: number; note: string }) {
    const review: Review = {
      id: String(Math.random()).slice(2),
      albumId,
      stars,
      note: note || "",
      createdAt: new Date().toISOString(),
    };
    setDb((d) => ({ ...d, reviews: [review, ...d.reviews] }));
    setShowAdd(false);
    setTab("feed");
  }

  function toggleTheme() {
    setDb((d) => ({ ...d, theme: d.theme === "dark" ? "light" : "dark" }));
  }

  return (
    <div className="h-screen flex bg-slate-50 dark:bg-slate-900 overflow-hidden">
      <Sidebar
        activeTab={tab}
        onTabChange={setTab}
        onAddReview={() => setShowAdd(true)}
        theme={db.theme}
        onThemeToggle={toggleTheme}
      />

      <main className="flex-1 overflow-y-auto min-w-0">
        {tab === "feed" && <Feed items={feedItems} />}
        {tab === "rankings" && (
          <div className="space-y-3 p-6">
            <Card>
              <h2 className="text-lg font-semibold">Rankings coming soon</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Album rankings and charts will be available here.
              </p>
            </Card>
          </div>
        )}
        {tab === "profile" && <Profile reviews={myReviews} />}
      </main>

      {showAdd && (
        <AddReviewModal
          onClose={() => setShowAdd(false)}
          onSave={addReview}
        />
      )}
    </div>
  );
}

