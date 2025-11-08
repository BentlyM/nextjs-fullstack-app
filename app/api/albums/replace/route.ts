import { NextRequest, NextResponse } from 'next/server';
import { deleteAlbum, createAlbum, getAllAlbums, getAlbumCount, getInitialAlbums } from '@/lib/db';
import { getAllComparisons } from '@/lib/db';
import { recalculateAllScores, getInitialScore } from '@/lib/scoring';
import { updateAlbumScore } from '@/lib/db';
import { getSafeImageUrl } from '@/lib/image-utils';

// POST /api/albums/replace - Replace a duplicate album (delete old, create new, recalculate scores)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { oldAlbumId, title, artist, artUrl, isInitial, initialLiked } = body;
    
    if (!oldAlbumId || !title || !artist) {
      return NextResponse.json(
        { error: 'oldAlbumId, title, and artist are required' },
        { status: 400 }
      );
    }

    // Delete the old album (this will cascade delete comparisons and reviews)
    await deleteAlbum(oldAlbumId);

    // All albums start with default score
    const score = 5.0;
    
    // Validate and sanitize artUrl
    const safeArtUrl = getSafeImageUrl(artUrl);
    
    // Create the new album
    const newAlbum = await createAlbum({
      title,
      artist,
      artUrl: safeArtUrl,
      isInitial: false,
      initialLiked: null,
      score,
    });

    // Recalculate all scores after deletion
    const allAlbums = await getAllAlbums();
    const allComparisons = await getAllComparisons();
    const newScores = recalculateAllScores(allAlbums, allComparisons);
    
    // Update all album scores
    const updatePromises = Array.from(newScores.entries()).map(([albumId, score]) => 
      updateAlbumScore(albumId, score)
    );
    await Promise.all(updatePromises);
    
    // Get updated albums
    const updatedAlbums = await getAllAlbums();
    
    return NextResponse.json({ 
      album: updatedAlbums.find(a => a.id === newAlbum.id) || newAlbum,
      needsComparison: updatedAlbums.length > 1 // Need comparison if there are other albums
    });
  } catch (error) {
    console.error('Error replacing album:', error);
    return NextResponse.json(
      { error: 'Failed to replace album' },
      { status: 500 }
    );
  }
}

