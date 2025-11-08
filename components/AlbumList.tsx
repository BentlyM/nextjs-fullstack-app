"use client";

import { useState, useEffect } from "react";
import { Album } from "@/lib/album-types";
import Image from "next/image";
import Card from "./ui/Card";
import { isValidImageUrl } from "@/lib/image-utils";

interface AlbumListProps {
  albums: Album[];
}

interface Review {
  id: string;
  albumId: string | null;
  title: string;
  artist: string;
  artUrl: string | null;
  releaseDate: string | null;
  genre: string | null;
  description: string | null;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export default function AlbumList({ albums }: AlbumListProps) {
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [editingReviews, setEditingReviews] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Record<string, boolean>>({});

  // Ensure albums is always an array
  const albumsArray = Array.isArray(albums) ? albums : [];
  
  // Sort albums by score (highest first)
  const sortedAlbums = [...albumsArray].sort((a, b) => b.score - a.score);

  // Load reviews on mount
  useEffect(() => {
    const loadReviews = async () => {
      try {
        const response = await fetch('/api/reviews');
        const data = await response.json();
        if (data.reviews) {
          const reviewsMap: Record<string, Review> = {};
          const editingMap: Record<string, string> = {};
          data.reviews.forEach((review: Review) => {
            // Only show reviews for albums in the ranking (those with albumId)
            if (review.albumId) {
              reviewsMap[review.albumId] = review;
              editingMap[review.albumId] = review.note;
            }
          });
          setReviews(reviewsMap);
          setEditingReviews(editingMap);
        }
      } catch (error) {
        console.error('Failed to load reviews:', error);
      }
    };
    loadReviews();
  }, []);

  const handleReviewChange = (albumId: string, note: string) => {
    setEditingReviews(prev => ({ ...prev, [albumId]: note }));
  };

  const handleSaveReview = async (albumId: string) => {
    setSaving(prev => ({ ...prev, [albumId]: true }));
    try {
      const note = editingReviews[albumId] || '';
      const album = sortedAlbums.find(a => a.id === albumId);
      if (!album) return;

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          albumId, 
          title: album.title,
          artist: album.artist,
          artUrl: album.artUrl || undefined,
          note 
        }),
      });
      const data = await response.json();
      if (data.review) {
        setReviews(prev => ({ ...prev, [albumId]: data.review }));
      }
      setOpenMenu(null);
    } catch (error) {
      console.error('Failed to save review:', error);
    } finally {
      setSaving(prev => ({ ...prev, [albumId]: false }));
    }
  };

  const handleEditReview = (albumId: string) => {
    // Focus the textarea for this album
    const textarea = document.querySelector(`textarea[data-album-id="${albumId}"]`) as HTMLTextAreaElement;
    if (textarea) {
      textarea.focus();
      textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setOpenMenu(null);
  };

  const handleDeleteReview = async (albumId: string) => {
    const review = reviews[albumId];
    if (!review) return;

    if (!confirm('Are you sure you want to delete this review? This action cannot be undone.')) {
      setOpenMenu(null);
      return;
    }

    setDeleting(prev => ({ ...prev, [albumId]: true }));
    try {
      const response = await fetch(`/api/reviews?id=${review.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete review');
      }

      // Remove from state
      setReviews(prev => {
        const newReviews = { ...prev };
        delete newReviews[albumId];
        return newReviews;
      });
      setEditingReviews(prev => {
        const newEditing = { ...prev };
        newEditing[albumId] = '';
        return newEditing;
      });
    } catch (error) {
      console.error('Failed to delete review:', error);
      alert('Failed to delete review. Please try again.');
    } finally {
      setDeleting(prev => ({ ...prev, [albumId]: false }));
      setOpenMenu(null);
    }
  };

  if (sortedAlbums.length === 0) {
    return (
      <div className="space-y-3">
        <Card>
          <h2 className="text-lg font-semibold">Rankings</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            No albums added yet. Start by adding your first 5 albums!
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Card>
        <h2 className="text-lg font-semibold">Rankings</h2>
      </Card>
      
      {sortedAlbums.map((album, index) => (
        <Card key={album.id}>
          <div className="flex gap-3">
            {/* Album Art */}
            {isValidImageUrl(album.artUrl) ? (
              album.artUrl!.startsWith('/') ? (
                <Image
                  src={album.artUrl!}
                  alt={album.title}
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
              ) : (
                <img
                  src={album.artUrl!}
                  alt={album.title}
                  className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                />
              )
            ) : (
              <div className="w-16 h-16 rounded-xl bg-slate-200 dark:bg-slate-700 flex-shrink-0 flex items-center justify-center">
                <span className="text-2xl">🎵</span>
              </div>
            )}

            {/* Album Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="font-medium text-slate-900 dark:text-slate-100">{album.title}</div>
                <span className="text-sm text-slate-500 dark:text-slate-400">{album.artist}</span>
              </div>
              
              {/* Score */}
              <div className="flex items-center gap-3 mt-2">
                <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {album.score.toFixed(1)}
                </div>
                <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-2 max-w-[120px]">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      album.score >= 8 ? "bg-green-500" :
                      album.score >= 6 ? "bg-yellow-500" :
                      album.score >= 4 ? "bg-orange-500" :
                      "bg-red-500"
                    }`}
                    style={{ width: `${(album.score / 10) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">#{index + 1}</span>
              </div>
            </div>
          </div>

          {/* Review Section */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Your Review (optional)
            </label>
            <textarea
              data-album-id={album.id}
              value={editingReviews[album.id] || ''}
              onChange={(e) => handleReviewChange(album.id, e.target.value)}
              placeholder="Share your thoughts about this album..."
              rows={3}
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            />
            <div className="flex justify-end items-center gap-2 mt-2">
              {(reviews[album.id] || editingReviews[album.id]) && (
                <div className="relative">
                  <button
                    onClick={() => setOpenMenu(openMenu === album.id ? null : album.id)}
                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    aria-label="Review options"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-slate-600 dark:text-slate-400"
                    >
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="12" cy="5" r="1" />
                      <circle cx="12" cy="19" r="1" />
                    </svg>
                  </button>
                  
                  {openMenu === album.id && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setOpenMenu(null)}
                      />
                      <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-20 py-1">
                        <button
                          onClick={() => handleEditReview(album.id)}
                          className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          Edit Review
                        </button>
                        <button
                          onClick={() => handleDeleteReview(album.id)}
                          disabled={deleting[album.id]}
                          className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleting[album.id] ? 'Deleting...' : 'Delete Review'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
              <button
                onClick={() => handleSaveReview(album.id)}
                disabled={saving[album.id]}
                className="px-4 py-1.5 text-sm rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving[album.id] ? 'Saving...' : 'Save Review'}
              </button>
            </div>
            {reviews[album.id]?.note && (
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Last updated: {new Date(reviews[album.id].updatedAt).toLocaleDateString()}
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
