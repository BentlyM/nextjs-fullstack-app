import { NextRequest, NextResponse } from 'next/server';

interface iTunesAlbum {
  collectionId: number;
  collectionName: string;
  artistName: string;
  artworkUrl100: string;
  artworkUrl600?: string;
  releaseDate: string;
  primaryGenreName: string;
}

interface LastFmAlbum {
  album: {
    name: string;
    artist: string;
    image: Array<{ '#text': string; size: string }>;
    wiki?: {
      published: string;
      summary: string;
    };
  };
}

// Search albums using iTunes API (free, no auth required)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      );
    }

    // Search iTunes API
    const itunesResponse = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=album&limit=20`
    );

    if (!itunesResponse.ok) {
      throw new Error('iTunes API request failed');
    }

    const itunesData = await itunesResponse.json();
    const albums = itunesData.results || [];

    // Enrich with Last.fm data for descriptions (optional, won't fail if unavailable)
    const enrichedAlbums = await Promise.all(
      albums.map(async (album: iTunesAlbum) => {
        let description = '';
        let releaseDate = album.releaseDate?.split('T')[0] || '';

        try {
          // Try to get additional info from Last.fm (free API, requires API key for production)
          // If no API key is set, we'll skip this step
          if (process.env.LASTFM_API_KEY && process.env.LASTFM_API_KEY !== 'demo') {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
            
            const lastFmResponse = await fetch(
              `https://ws.audioscrobbler.com/2.0/?method=album.getinfo&api_key=${process.env.LASTFM_API_KEY}&artist=${encodeURIComponent(album.artistName)}&album=${encodeURIComponent(album.collectionName)}&format=json`,
              { signal: controller.signal }
            );
            
            clearTimeout(timeoutId);

            if (lastFmResponse.ok) {
              const lastFmData: LastFmAlbum = await lastFmResponse.json();
              if (lastFmData.album?.wiki?.summary) {
                // Clean up HTML tags and truncate
                description = lastFmData.album.wiki.summary
                  .replace(/<[^>]*>/g, '')
                  .substring(0, 500);
              }
            }
          }
        } catch (error) {
          // Silently fail - description is optional
          // iTunes data is sufficient for the app to work
        }

        return {
          id: `itunes-${album.collectionId}`,
          title: album.collectionName,
          artist: album.artistName,
          artUrl: album.artworkUrl600 || album.artworkUrl100?.replace('100x100', '600x600') || album.artworkUrl100,
          releaseDate: releaseDate,
          genre: album.primaryGenreName,
          description: description,
          source: 'itunes',
        };
      })
    );

    return NextResponse.json({ albums: enrichedAlbums });
  } catch (error) {
    console.error('Error searching albums:', error);
    return NextResponse.json(
      { error: 'Failed to search albums' },
      { status: 500 }
    );
  }
}

