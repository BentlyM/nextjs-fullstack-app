import { NextRequest, NextResponse } from 'next/server';
import { getAllAlbums } from '@/lib/db';
import { selectComparisonAlbums } from '@/lib/scoring';

// POST /api/comparisons/session - Start a comparison session for a new album
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { newAlbumId, maxComparisons = 5 } = body;
    
    if (!newAlbumId) {
      return NextResponse.json(
        { error: 'newAlbumId is required' },
        { status: 400 }
      );
    }
    
    // Get all existing albums except the new one
    const allAlbums = await getAllAlbums();
    const existingAlbums = allAlbums.filter(album => album.id !== newAlbumId);
    
    if (existingAlbums.length === 0) {
      return NextResponse.json(
        { error: 'No albums available for comparison' },
        { status: 400 }
      );
    }
    
    // Select the best albums for comparison
    const comparisonAlbums = selectComparisonAlbums(existingAlbums, maxComparisons);
    
    return NextResponse.json({ 
      comparisonAlbums,
      totalComparisons: comparisonAlbums.length
    });
  } catch (error) {
    console.error('Error starting comparison session:', error);
    return NextResponse.json(
      { error: 'Failed to start comparison session' },
      { status: 500 }
    );
  }
}
