"use client";

import { useState, useMemo } from "react";
import { Album } from "@/lib/types";
import { searchCatalog } from "@/lib/data";
import Stars from "./ui/Stars";
import Image from "next/image";

interface AddReviewModalProps {
  onClose: () => void;
  onSave: (review: { albumId: string; stars: number; note: string }) => void;
}

export default function AddReviewModal({ onClose, onSave }: AddReviewModalProps) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Album | null>(null);
  const [stars, setStars] = useState(5);
  const [note, setNote] = useState("");

  const results = useMemo(() => {
    return query.trim() ? searchCatalog(query.trim()) : [];
  }, [query]);

  function handleSubmit() {
    if (!picked) {
      alert("Pick an album first");
      return;
    }
    onSave({ albumId: picked.id, stars, note });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm grid place-items-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl max-w-2xl w-full overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold text-lg">Add Album Review</h3>
          <button
            onClick={onClose}
            className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-xl leading-none"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        <div className="p-4 grid gap-4">
          <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <span>🔎</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search album or artist…"
              className="flex-1 outline-none bg-transparent"
              disabled={!!picked}
            />
          </div>

          {picked ? (
            <div className="flex gap-4 items-start">
              <Image
                src={picked.art}
                alt={`${picked.title} cover`}
                width={96}
                height={96}
                className="h-24 w-24 rounded-xl object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{picked.title}</div>
                <div className="text-sm text-slate-600 dark:text-slate-300">{picked.artist}</div>
                <div className="mt-2">
                  <Stars value={stars} onChange={setStars} size="text-2xl" />
                </div>
                <label className="grid gap-1 text-sm mt-3">
                  <span>Notes (optional)</span>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    className="border rounded-lg px-3 py-2 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
                    placeholder="What stood out?"
                  />
                </label>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleSubmit}
                  className="self-start px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setPicked(null);
                    setQuery("");
                  }}
                  className="self-start px-4 py-2 rounded-md border border-slate-300 dark:border-slate-600 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Change
                </button>
              </div>
            </div>
          ) : (
            <div>
              {!query && (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                  Start typing to search…
                </p>
              )}
              {query && results.length === 0 && (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                  No matches found.
                </p>
              )}
              {results.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {results.map((album) => (
                    <button
                      key={album.id}
                      onClick={() => setPicked(album)}
                      className="text-left group transition-transform hover:scale-105"
                    >
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-1 group-hover:opacity-90 transition-opacity shadow-md group-hover:shadow-lg">
                        <Image
                          src={album.art}
                          alt={`${album.title} cover`}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="mt-1">
                        <div className="font-medium leading-tight truncate group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors">
                          {album.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                          {album.artist}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

