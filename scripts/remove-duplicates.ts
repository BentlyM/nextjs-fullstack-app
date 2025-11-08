import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

// Ensure DATABASE_URL is set
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'file:./dev.db';
}

const prisma = new PrismaClient();

async function removeDuplicates() {
  try {
    console.log('Fetching all albums...');
    const allAlbums = await prisma.album.findMany({
      orderBy: { addedAt: 'asc' },
    });

    console.log(`Found ${allAlbums.length} total albums`);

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
    const duplicates: Array<{ key: string; albums: typeof allAlbums }> = [];
    
    albumMap.forEach((albums, key) => {
      if (albums.length > 1) {
        duplicates.push({ key, albums });
      }
    });

    console.log(`\nFound ${duplicates.length} duplicate groups:`);
    duplicates.forEach(({ key, albums }) => {
      const [title, artist] = key.split('|');
      console.log(`  - "${title}" by "${artist}": ${albums.length} copies`);
    });

    if (duplicates.length === 0) {
      console.log('\nNo duplicates found!');
      return;
    }

    // For each duplicate group, keep the best one and delete the rest
    let totalDeleted = 0;
    const albumsToDelete: string[] = [];

    for (const { albums } of duplicates) {
      // Get comparison counts for all albums in this group
      const albumsWithData = await Promise.all(
        albums.map(async (album) => {
          const comparisons = await prisma.comparison.count({
            where: {
              OR: [
                { album1Id: album.id },
                { album2Id: album.id },
              ],
            },
          });
          return { album, comparisons };
        })
      );

      // Sort by:
      // 1. Number of comparisons (more comparisons = more valuable)
      // 2. Is initial album (keep initial albums)
      // 3. Date added (keep older ones)
      albumsWithData.sort((a, b) => {
        // Prefer albums with more comparisons
        if (b.comparisons !== a.comparisons) {
          return b.comparisons - a.comparisons;
        }
        
        // Prefer initial albums
        if (a.album.isInitial !== b.album.isInitial) {
          return a.album.isInitial ? -1 : 1;
        }
        
        // Prefer older albums
        return new Date(a.album.addedAt).getTime() - new Date(b.album.addedAt).getTime();
      });

      // Keep the first one, mark others for deletion
      console.log(`\nKeeping album: "${albumsWithData[0].album.title}" by "${albumsWithData[0].album.artist}" (${albumsWithData[0].comparisons} comparisons)`);
      
      for (let i = 1; i < albumsWithData.length; i++) {
        const album = albumsWithData[i].album;
        albumsToDelete.push(album.id);
        console.log(`  - Will delete: "${album.title}" by "${album.artist}" (ID: ${album.id})`);
      }
    }

    if (albumsToDelete.length === 0) {
      console.log('\nNo duplicates to delete!');
      return;
    }

    console.log(`\nDeleting ${albumsToDelete.length} duplicate album(s)...`);

    // Delete duplicates (comparisons will be cascade deleted)
    for (const id of albumsToDelete) {
      await prisma.album.delete({
        where: { id },
      });
      totalDeleted++;
    }

    console.log(`\n✅ Successfully removed ${totalDeleted} duplicate album(s)!`);
    console.log(`Remaining albums: ${allAlbums.length - totalDeleted}`);

  } catch (error) {
    console.error('Error removing duplicates:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

removeDuplicates()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

