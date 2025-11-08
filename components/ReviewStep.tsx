"use client";

import { useState } from "react";
import { Album } from "@/lib/album-types";
import Image from "next/image";
import { isValidImageUrl } from "@/lib/image-utils";

interface ReviewStepProps {
  album: Album;
  onSave: (note: string) => void;
  onSkip: () => void;
}

export default function ReviewStep({ album, onSave, onSkip }: ReviewStepProps) {
  const [note, setNote] = useState("");

  const handleSubmit = () => {
    onSave(note);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-6 max-w-2xl w-full">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
            Write Your Review (Optional)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Share your thoughts about this album. You can skip this step if you prefer.
          </p>
        </div>

        <div className="flex gap-4 mb-4">
          {isValidImageUrl(album.artUrl) ? (
            album.artUrl!.startsWith('/') ? (
              <Image
                src={album.artUrl!}
                alt={album.title}
                width={96}
                height={96}
                className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
              />
            ) : (
              <img
                src={album.artUrl!}
                alt={album.title}
                className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
              />
            )
          ) : (
            <div className="w-24 h-24 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">🎵</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-lg">{album.title}</div>
            <div className="text-sm text-slate-600 dark:text-slate-300">{album.artist}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Score: {album.score.toFixed(1)}/10
            </div>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Your Review
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={6}
            className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            placeholder="Share your thoughts about this album..."
            autoFocus
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onSkip}
            className="px-4 py-2 rounded-md border border-slate-300 dark:border-slate-600 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Submit & Add to Rankings
          </button>
        </div>
      </div>
    </div>
  );
}

