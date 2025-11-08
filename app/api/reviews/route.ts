import { NextRequest, NextResponse } from 'next/server';
import { getReviewByAlbumId, getAllReviews, createReview, deleteReview } from '@/lib/db';

// GET /api/reviews - Get all reviews or a specific review by albumId
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const albumId = searchParams.get('albumId');

    if (albumId) {
      const review = await getReviewByAlbumId(albumId);
      return NextResponse.json({ review });
    } else {
      const reviews = await getAllReviews();
      return NextResponse.json({ reviews });
    }
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// POST /api/reviews - Create or update a review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      albumId, 
      title, 
      artist, 
      artUrl, 
      releaseDate, 
      genre, 
      description, 
      note 
    } = body;

    if (!title || !artist) {
      return NextResponse.json(
        { error: 'title and artist are required' },
        { status: 400 }
      );
    }

    const review = await createReview({
      albumId: albumId || undefined,
      title,
      artist,
      artUrl: artUrl || undefined,
      releaseDate: releaseDate || undefined,
      genre: genre || undefined,
      description: description || undefined,
      note: note || '',
    });

    return NextResponse.json({ review });
  } catch (error) {
    console.error('Error creating/updating review:', error);
    return NextResponse.json(
      { error: 'Failed to create/update review' },
      { status: 500 }
    );
  }
}

// DELETE /api/reviews - Delete a review
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reviewId = searchParams.get('id');

    if (!reviewId) {
      return NextResponse.json(
        { error: 'Review ID is required' },
        { status: 400 }
      );
    }

    await deleteReview(reviewId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting review:', error);
    return NextResponse.json(
      { error: 'Failed to delete review' },
      { status: 500 }
    );
  }
}

