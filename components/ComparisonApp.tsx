"use client";

import { useState, useEffect } from "react";
import { Album } from "@/lib/album-types";
import InitialSetup from "./InitialSetup";
import AlbumComparison from "./AlbumComparison";
import AlbumList from "./AlbumList";
import AddAlbumModal from "./AddAlbumModal";
import ReviewModal from "./ReviewModal";
import ReviewStep from "./ReviewStep";
import Sidebar from "./Sidebar";
import Card from "./ui/Card";

export default function ComparisonApp() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [hasInitialAlbums, setHasInitialAlbums] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [tab, setTab] = useState("rankings");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [comparisonSession, setComparisonSession] = useState<{
    newAlbum: Album;
    comparisons: Album[];
    currentIndex: number;
  } | null>(null);
  const [showReviewStep, setShowReviewStep] = useState(false);
  const [albumForReview, setAlbumForReview] = useState<Album | null>(null);

  // Load albums on mount
  useEffect(() => {
    loadAlbums();
    // Load theme from localStorage
    const savedTheme = localStorage.getItem("musee_theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("musee_theme", theme);
  }, [theme]);

  const loadAlbums = async () => {
    try {
      const response = await fetch('/api/albums');
      const data = await response.json();
      setAlbums(Array.isArray(data.albums) ? data.albums : []);
      // No longer need initial albums check - app works with 0 albums
      setHasInitialAlbums(true);
    } catch (error) {
      console.error('Failed to load albums:', error);
      setAlbums([]);
      setHasInitialAlbums(true);
    } finally {
      setLoading(false);
    }
  };

  const handleInitialSetupComplete = () => {
    setHasInitialAlbums(true);
    loadAlbums();
  };

  const handleAddAlbum = async (albumData: { title: string; artist: string; artUrl?: string }) => {
    try {
      const response = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(albumData),
      });
      
      const data = await response.json();
      
      if (data.needsComparison) {
        // Start comparison session
        const sessionResponse = await fetch('/api/comparisons/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newAlbumId: data.album.id }),
        });
        
        const sessionData = await sessionResponse.json();
        
        setComparisonSession({
          newAlbum: data.album,
          comparisons: sessionData.comparisonAlbums,
          currentIndex: 0,
        });
        
        setShowAddModal(false);
      } else {
        // Initial album added, just reload
        loadAlbums();
        setShowAddModal(false);
      }
    } catch (error) {
      console.error('Failed to add album:', error);
    }
  };

  const handleComparison = async (winnerId: string) => {
    if (!comparisonSession) return;
    
    const currentComparison = comparisonSession.comparisons[comparisonSession.currentIndex];
    
    // Record the comparison
    await fetch('/api/comparisons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        album1Id: comparisonSession.newAlbum.id,
        album2Id: currentComparison.id,
        winnerId,
      }),
    });
    
    // Move to next comparison or finish
    if (comparisonSession.currentIndex < comparisonSession.comparisons.length - 1) {
      setComparisonSession({
        ...comparisonSession,
        currentIndex: comparisonSession.currentIndex + 1,
      });
    } else {
      // Comparison session complete - show review step
      const updatedAlbum = await fetch(`/api/albums`).then(r => r.json()).then(d => 
        d.albums.find((a: Album) => a.id === comparisonSession.newAlbum.id)
      );
      
      setAlbumForReview(updatedAlbum || comparisonSession.newAlbum);
      setComparisonSession(null);
      setShowReviewStep(true);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleAlbumSelected = async (albumData: {
    title: string;
    artist: string;
    artUrl?: string;
    releaseDate?: string;
    genre?: string;
    description?: string;
  }) => {
    try {
      // Create album in database
      const response = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: albumData.title,
          artist: albumData.artist,
          artUrl: albumData.artUrl,
        }),
      });

      const responseData = await response.json();

      // Check if duplicate album exists
      if (response.status === 409 && responseData.error === 'DUPLICATE_ALBUM') {
        const duplicate = responseData.duplicateAlbum;
        const shouldReplace = confirm(
          `"${duplicate.title}" by ${duplicate.artist} already exists in your rankings.\n\n` +
          `Would you like to remove the original and re-rank this album?\n\n` +
          `This will delete the original album (score: ${duplicate.score.toFixed(1)}) and its review, then add this album for comparison.`
        );

        if (!shouldReplace) {
          return; // User cancelled
        }

        // Replace the duplicate album
        const replaceResponse = await fetch('/api/albums/replace', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            oldAlbumId: duplicate.id,
            title: albumData.title,
            artist: albumData.artist,
            artUrl: albumData.artUrl,
          }),
        });

        if (!replaceResponse.ok) {
          throw new Error('Failed to replace album');
        }

        const replaceData = await replaceResponse.json();
        const newAlbum = replaceData.album;

        // Close review modal
        setShowReviewModal(false);

        // Reload albums to get updated scores
        await loadAlbums();

        // Check if we need to do comparisons
        if (replaceData.needsComparison) {
          // Start comparison session
          const sessionResponse = await fetch('/api/comparisons/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ newAlbumId: newAlbum.id }),
          });

          if (!sessionResponse.ok) {
            throw new Error('Failed to start comparison session');
          }

          const sessionData = await sessionResponse.json();

          setComparisonSession({
            newAlbum: newAlbum,
            comparisons: sessionData.comparisonAlbums,
            currentIndex: 0,
          });
        } else {
          // No comparisons needed, go straight to review step
          setAlbumForReview(newAlbum);
          setShowReviewStep(true);
        }
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to create album');
      }

      const data = responseData;
      const newAlbum = data.album;

      // Close review modal
      setShowReviewModal(false);

      // Check if we need to do comparisons (if there are existing albums)
      if (albums.length > 0 && data.needsComparison) {
        // Start comparison session
        const sessionResponse = await fetch('/api/comparisons/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newAlbumId: newAlbum.id }),
        });

        if (!sessionResponse.ok) {
          throw new Error('Failed to start comparison session');
        }

        const sessionData = await sessionResponse.json();

        setComparisonSession({
          newAlbum: newAlbum,
          comparisons: sessionData.comparisonAlbums,
          currentIndex: 0,
        });
      } else {
        // No comparisons needed (first album or no existing albums), go straight to review step
        setAlbumForReview(newAlbum);
        setShowReviewStep(true);
      }
    } catch (error) {
      console.error('Failed to create album:', error);
      alert('Failed to create album. Please try again.');
    }
  };

  const handleReviewSubmit = async (note: string) => {
    if (!albumForReview) return;

    try {
      // Save the review
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          albumId: albumForReview.id,
          title: albumForReview.title,
          artist: albumForReview.artist,
          artUrl: albumForReview.artUrl || undefined,
          note: note,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save review');
      }

      // Reload albums to show updated rankings
      await loadAlbums();
      setShowReviewStep(false);
      setAlbumForReview(null);
      setTab("rankings");
    } catch (error) {
      console.error('Failed to save review:', error);
      alert('Failed to save review. Please try again.');
    }
  };

  const handleReviewSkip = async () => {
    if (!albumForReview) return;

    // Just reload albums and close
    await loadAlbums();
    setShowReviewStep(false);
    setAlbumForReview(null);
    setTab("rankings");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Loading...
        </div>
      </div>
    );
  }

  if (!hasInitialAlbums) {
    return <InitialSetup onComplete={handleInitialSetupComplete} />;
  }

  if (comparisonSession) {
    return (
      <AlbumComparison
        newAlbum={comparisonSession.newAlbum}
        comparisonAlbum={comparisonSession.comparisons[comparisonSession.currentIndex]}
        currentStep={comparisonSession.currentIndex + 1}
        totalSteps={comparisonSession.comparisons.length}
        onChoice={handleComparison}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900">
      <Sidebar
        activeTab={tab}
        onTabChange={setTab}
        onAddReview={() => setShowReviewModal(true)}
        theme={theme}
        onThemeToggle={toggleTheme}
      />

      <main className="flex-1 max-w-2xl mx-auto p-6">
        {tab === "rankings" && (
          <div>
            <div className="mb-3 flex justify-end">
              <button
                onClick={async () => {
                  if (confirm('Remove all duplicate albums? This will keep the album with the most comparisons.')) {
                    try {
                      const response = await fetch('/api/albums/cleanup', { method: 'POST' });
                      const data = await response.json();
                      alert(`Removed ${data.deleted || 0} duplicate album(s)`);
                      loadAlbums();
                    } catch (error) {
                      console.error('Failed to cleanup duplicates:', error);
                      alert('Failed to remove duplicates');
                    }
                  }
                }}
                className="px-3 py-1.5 text-xs bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                Remove Duplicates
              </button>
            </div>
            <AlbumList albums={albums} />
          </div>
        )}
        {tab === "feed" && (
          <div className="space-y-3">
            <Card>
              <h2 className="text-lg font-semibold">Feed</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Your album comparison feed will appear here.
              </p>
            </Card>
          </div>
        )}
        {tab === "profile" && (
          <div className="space-y-3">
            <Card>
              <h2 className="text-lg font-semibold">Profile</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Your profile and statistics will appear here.
              </p>
            </Card>
          </div>
        )}
      </main>

      {showAddModal && (
        <AddAlbumModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddAlbum}
        />
      )}

      {showReviewModal && (
        <ReviewModal
          onClose={() => setShowReviewModal(false)}
          onAlbumSelected={handleAlbumSelected}
        />
      )}

      {showReviewStep && albumForReview && (
        <ReviewStep
          album={albumForReview}
          onSave={handleReviewSubmit}
          onSkip={handleReviewSkip}
        />
      )}
    </div>
  );
}
