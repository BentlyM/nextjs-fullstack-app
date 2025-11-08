"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";

interface AlbumSearchResult {
  id: string;
  title: string;
  artist: string;
  artUrl: string;
  releaseDate?: string;
  genre?: string;
  description?: string;
  source: string;
}

interface ReviewModalProps {
  onClose: () => void;
  onAlbumSelected: (album: {
    title: string;
    artist: string;
    artUrl?: string;
    releaseDate?: string;
    genre?: string;
    description?: string;
  }) => void;
}

export default function ReviewModal({ onClose, onAlbumSelected }: ReviewModalProps) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<AlbumSearchResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<AlbumSearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || picked) {
      setResults([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setSearching(true);
      setError(null);
      try {
        const response = await fetch(`/api/albums/search?q=${encodeURIComponent(query)}`);
        if (!response.ok) {
          throw new Error('Search failed');
        }
        const data = await response.json();
        setResults(data.albums || []);
      } catch (err) {
        setError('Failed to search albums. Please try again.');
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, picked]);

  function handleSelect() {
    if (!picked) {
      alert("Please select an album first");
      return;
    }
    onAlbumSelected({
      title: picked.title,
      artist: picked.artist,
      artUrl: picked.artUrl,
      releaseDate: picked.releaseDate,
      genre: picked.genre,
      description: picked.description,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm grid place-items-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-scale-in"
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

        <div className="flex-1 overflow-y-auto p-4">
          {!picked ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border rounded-xl px-3 py-2 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                <span>🔎</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by album name or artist..."
                  className="flex-1 outline-none bg-transparent text-inherit placeholder:text-slate-500 dark:placeholder:text-slate-400"
                  autoFocus
                />
                {searching && (
                  <span className="text-sm text-slate-500 dark:text-slate-400">Searching...</span>
                )}
              </div>

              {error && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  {error}
                </div>
              )}

              {!query && (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
                  Start typing to search for albums...
                </p>
              )}

              {query && !searching && results.length === 0 && !error && (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
                  No albums found. Try a different search term.
                </p>
              )}

              {results.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {results.map((album) => (
                    <button
                      key={album.id}
                      onClick={() => setPicked(album)}
                      className="text-left group transition-transform hover:scale-105"
                    >
                      <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-2 group-hover:opacity-90 transition-opacity shadow-md group-hover:shadow-lg">
                        {album.artUrl ? (
                          <img
                            src={album.artUrl}
                            alt={`${album.title} cover`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                            <span className="text-3xl">🎵</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-medium leading-tight truncate group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors text-sm">
                          {album.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                          {album.artist}
                        </div>
                        {album.releaseDate && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {new Date(album.releaseDate).getFullYear()}
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                {picked.artUrl ? (
                  <img
                    src={picked.artUrl}
                    alt={`${picked.title} cover`}
                    className="w-32 h-32 rounded-xl object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                    <span className="text-4xl">🎵</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-lg">{picked.title}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-300">{picked.artist}</div>
                  {picked.releaseDate && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Released: {new Date(picked.releaseDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </div>
                  )}
                  {picked.genre && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Genre: {picked.genre}
                    </div>
                  )}
                  {picked.description && (
                    <div className="mt-3 text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                      {picked.description}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setPicked(null);
                    setQuery("");
                  }}
                  className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Change
                </button>
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-md border border-slate-300 dark:border-slate-600 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSelect}
                  className="px-4 py-2 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Continue to Comparison
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

