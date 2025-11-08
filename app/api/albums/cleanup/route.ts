import { NextResponse } from 'next/server';
import { getAllAlbums, deleteAlbum, getComparisonsForAlbum } from '@/lib/db';

// GET /api/albums/cleanup - Check for duplicate albums
export async function GET() {
  try {
    const allAlbums = await getAllAlbums();
    
    // Group albums by title and artist (case-insensitive)
    const albumMap = new Map<string, typeof allAlbums>();
    
    allAlbums.forEach(album => {
      const key = `${album.title.toLowerCase().trim()}|${album.artist.toLowerCase().trim()}`;
      
      if (!albumMap.has(key)) {
        albumMap.set(key, []);
      }
      albumMap.get(key)!.push(album);
    });
    
    // Find duplicates
    const duplicates: Array<{ title: string; artist: string; count: number; albums: typeof allAlbums }> = [];
    
    albumMap.forEach((albums, key) => {
      if (albums.length > 1) {
        const [title, artist] = key.split('|');
        duplicates.push({
          title,
          artist,
          count: albums.length,
          albums: albums.map(a => ({ id: a.id, title: a.title, artist: a.artist, addedAt: a.addedAt }))
        });
      }
    });
    
    return NextResponse.json({
      totalAlbums: allAlbums.length,
      duplicateGroups: duplicates.length,
      totalDuplicates: duplicates.reduce((sum, d) => sum + d.count - 1, 0),
      duplicates
    });
  } catch (error) {
    console.error('Error checking for duplicates:', error);
    return NextResponse.json(
      { error: 'Failed to check for duplicates' },
      { status: 500 }
    );
  }
}

// POST /api/albums/cleanup - Remove duplicate albums from the database
export async function POST() {
  try {
    const allAlbums = await getAllAlbums();
    
    // Group albums by title and artist (case-insensitive)
    const albumMap = new Map<string, typeof allAlbums>();
    
    allAlbums.forEach(album => {
      const key = `${album.title.toLowerCase().trim()}|${album.artist.toLowerCase().trim()}`;
      
      if (!albumMap.has(key)) {
        albumMap.set(key, []);
      }
      albumMap.get(key)!.push(album);
    });
    
    // Find duplicates and keep the best one
    const duplicatesToDelete: string[] = [];
    let duplicatesFound = 0;
    
    // Process each group of duplicates
    for (const [key, albums] of albumMap.entries()) {
      if (albums.length > 1) {
        duplicatesFound += albums.length - 1;
        
        // Get comparison counts for all albums in this group
        const albumsWithComparisons = await Promise.all(
          albums.map(async (album) => {
            const comparisons = await getComparisonsForAlbum(album.id);
            return { album, comparisonCount: comparisons.length };
          })
        );
        
        // Sort by:
        // 1. Number of comparisons (more comparisons = more valuable)
        // 2. Is initial album (keep initial albums)
        // 3. Date added (keep older ones)
        albumsWithComparisons.sort((a, b) => {
          // Prefer albums with more comparisons
          if (b.comparisonCount !== a.comparisonCount) {
            return b.comparisonCount - a.comparisonCount;
          }
          
          // Prefer initial albums
          if (a.album.isInitial !== b.album.isInitial) {
            return a.album.isInitial ? -1 : 1;
          }
          
          // Prefer older albums
          return new Date(a.album.addedAt).getTime() - new Date(b.album.addedAt).getTime();
        });
        
        // Keep the first one, mark others for deletion
        for (let i = 1; i < albumsWithComparisons.length; i++) {
          duplicatesToDelete.push(albumsWithComparisons[i].album.id);
        }
      }
    }
    
    // Delete duplicates
    const deletePromises = duplicatesToDelete.map(id => deleteAlbum(id));
    await Promise.all(deletePromises);
    
    return NextResponse.json({
      message: `Removed ${duplicatesToDelete.length} duplicate album(s)`,
      duplicatesFound,
      deleted: duplicatesToDelete.length
    });
  } catch (error) {
    console.error('Error cleaning up duplicates:', error);
    return NextResponse.json(
      { error: 'Failed to clean up duplicates' },
      { status: 500 }
    );
  }
}

