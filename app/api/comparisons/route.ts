import { NextRequest, NextResponse } from 'next/server';
import { 
  createComparison, 
  getComparisonsForAlbum, 
  getAllComparisons,
  getAllAlbums,
  updateAlbumScore 
} from '@/lib/db';
import { calculateAlbumScore, recalculateAllScores } from '@/lib/scoring';

// GET /api/comparisons - Get comparisons
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const albumId = searchParams.get('albumId');
    
    const comparisons = albumId 
      ? await getComparisonsForAlbum(albumId)
      : await getAllComparisons();
    
    return NextResponse.json({ comparisons });
  } catch (error) {
    console.error('Error fetching comparisons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comparisons' },
      { status: 500 }
    );
  }
}

// POST /api/comparisons - Create a new comparison and update scores
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { album1Id, album2Id, winnerId } = body;
    
    if (!album1Id || !album2Id || !winnerId) {
      return NextResponse.json(
        { error: 'album1Id, album2Id, and winnerId are required' },
        { status: 400 }
      );
    }
    
    // Create the comparison
    const comparison = await createComparison({
      album1Id,
      album2Id,
      winnerId,
    });
    
    // Get all albums and comparisons for score recalculation
    const allAlbums = await getAllAlbums();
    const allComparisons = await getAllComparisons();
    
    // Recalculate all scores
    const newScores = recalculateAllScores(allAlbums, allComparisons);
    
    // Update all album scores
    const updatePromises = Array.from(newScores.entries()).map(([albumId, score]) => 
      updateAlbumScore(albumId, score)
    );
    
    await Promise.all(updatePromises);
    
    // Get updated albums
    const updatedAlbums = await getAllAlbums();
    
    return NextResponse.json({ 
      comparison,
      updatedAlbums
    });
  } catch (error) {
    console.error('Error creating comparison:', error);
    return NextResponse.json(
      { error: 'Failed to create comparison' },
      { status: 500 }
    );
  }
}
