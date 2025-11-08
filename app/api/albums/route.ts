import { NextRequest, NextResponse } from 'next/server';
import { getAllAlbums, createAlbum, getAlbumCount, getInitialAlbums, findDuplicateAlbum } from '@/lib/db';
import { getInitialScore } from '@/lib/scoring';
import { getSafeImageUrl } from '@/lib/image-utils';

// GET /api/albums - Get all albums or initial albums
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const initial = searchParams.get('initial') === 'true';
    
    const albums = initial ? await getInitialAlbums() : await getAllAlbums();
    const count = await getAlbumCount();
    
    // Ensure albums is always an array
    const albumsArray = Array.isArray(albums) ? albums : [];
    
    return NextResponse.json({ 
      albums: albumsArray,
      count: count || 0,
      hasInitialAlbums: true // Always true - no initial albums requirement
    });
  } catch (error) {
    console.error('Error fetching albums:', error);
    // Return empty array on error to prevent crashes
    return NextResponse.json({ 
      albums: [],
      count: 0,
      hasInitialAlbums: false
    });
  }
}

// POST /api/albums - Create a new album
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, artist, artUrl, isInitial, initialLiked } = body;
    
    if (!title || !artist) {
      return NextResponse.json(
        { error: 'Title and artist are required' },
        { status: 400 }
      );
    }
    
    // All albums start with default score - no initial album logic
    const score = 5.0; // Default score
    
    // Check for duplicate album
    const duplicate = await findDuplicateAlbum(title, artist);
    if (duplicate) {
      return NextResponse.json({ 
        error: 'DUPLICATE_ALBUM',
        duplicateAlbum: {
          id: duplicate.id,
          title: duplicate.title,
          artist: duplicate.artist,
          score: duplicate.score,
        }
      }, { status: 409 }); // 409 Conflict
    }
    
    // Validate and sanitize artUrl
    const safeArtUrl = getSafeImageUrl(artUrl);
    
    const album = await createAlbum({
      title,
      artist,
      artUrl: safeArtUrl,
      isInitial: false, // No initial albums
      initialLiked: null,
      score,
    });
    
    // Check if we need comparisons (if there are existing albums)
    const albumCount = await getAlbumCount();
    const needsComparison = albumCount > 1; // Need comparison if there are other albums
    
    return NextResponse.json({ 
      album,
      needsComparison
    });
  } catch (error) {
    console.error('Error creating album:', error);
    return NextResponse.json(
      { error: 'Failed to create album' },
      { status: 500 }
    );
  }
}
