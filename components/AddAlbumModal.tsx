"use client";

import { useState } from "react";

interface AddAlbumModalProps {
  onClose: () => void;
  onAdd: (album: { title: string; artist: string; artUrl?: string }) => void;
}

export default function AddAlbumModal({ onClose, onAdd }: AddAlbumModalProps) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [artUrl, setArtUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && artist) {
      onAdd({ title, artist, artUrl: artUrl || undefined });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-6 max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 mb-4">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">Add Album</h3>
          <button
            onClick={onClose}
            className="px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4">
            <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white dark:bg-slate-800">
              <span>🔎</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Album title *"
                className="flex-1 outline-none bg-transparent text-slate-900 dark:text-slate-100"
                required
              />
            </div>

            <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white dark:bg-slate-800">
              <span>👤</span>
              <input
                type="text"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Artist name *"
                className="flex-1 outline-none bg-transparent text-slate-900 dark:text-slate-100"
                required
              />
            </div>

            <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white dark:bg-slate-800">
              <span>🖼️</span>
              <input
                type="text"
                value={artUrl}
                onChange={(e) => setArtUrl(e.target.value)}
                placeholder="Album art URL (optional)"
                className="flex-1 outline-none bg-transparent text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="text-sm text-slate-600 dark:text-slate-400 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <strong>Note:</strong> After adding this album, you'll compare it against 5 existing albums to determine its ranking score.
            </div>

            <button
              type="submit"
              className="px-3 py-1.5 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Add Album
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
