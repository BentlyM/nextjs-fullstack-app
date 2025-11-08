import { PrismaClient } from '@prisma/client';
import type { Album, Comparison, Review } from '@prisma/client';

// Ensure DATABASE_URL is set (Next.js should load it from .env, but set a default if not)
if (!process.env.DATABASE_URL) {
  // Use relative path matching Prisma's default location
  process.env.DATABASE_URL = 'file:./prisma/dev.db';
}

// Use a singleton pattern for Prisma Client in development
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Album operations
export async function getAllAlbums(): Promise<Album[]> {
  return await prisma.album.findMany({
    orderBy: { score: 'desc' },
  });
}

export async function getAlbumCount(): Promise<number> {
  return await prisma.album.count();
}

export async function getInitialAlbums(): Promise<Album[]> {
  return await prisma.album.findMany({
    where: { isInitial: true },
    orderBy: { addedAt: 'asc' },
  });
}

export async function createAlbum(data: {
  title: string;
  artist: string;
  artUrl?: string;
  isInitial?: boolean;
  initialLiked?: boolean;
  score?: number;
}): Promise<Album> {
  return await prisma.album.create({
    data: {
      title: data.title,
      artist: data.artist,
      artUrl: data.artUrl || null,
      isInitial: data.isInitial || false,
      initialLiked: data.initialLiked || null,
      score: data.score || 5.0,
    },
  });
}

export async function updateAlbumScore(id: string, score: number): Promise<Album> {
  return await prisma.album.update({
    where: { id },
    data: { score },
  });
}

export async function deleteAlbum(id: string): Promise<void> {
  await prisma.album.delete({
    where: { id },
  });
}

export async function findDuplicateAlbum(title: string, artist: string): Promise<Album | null> {
  const allAlbums = await getAllAlbums();
  const normalizedTitle = title.toLowerCase().trim();
  const normalizedArtist = artist.toLowerCase().trim();
  
  return allAlbums.find(
    album => 
      album.title.toLowerCase().trim() === normalizedTitle &&
      album.artist.toLowerCase().trim() === normalizedArtist
  ) || null;
}

// Comparison operations
export async function createComparison(data: {
  album1Id: string;
  album2Id: string;
  winnerId: string;
}): Promise<Comparison> {
  return await prisma.comparison.create({
    data,
  });
}

export async function getComparisonsForAlbum(albumId: string): Promise<Comparison[]> {
  return await prisma.comparison.findMany({
    where: {
      OR: [
        { album1Id: albumId },
        { album2Id: albumId },
      ],
    },
  });
}

export async function getAllComparisons(): Promise<Comparison[]> {
  return await prisma.comparison.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function getComparisonCount(): Promise<number> {
  return await prisma.comparison.count();
}

// Batch operations
export async function batchCreateInitialAlbums(albums: Array<{
  title: string;
  artist: string;
  artUrl?: string;
  liked: boolean;
}>): Promise<Album[]> {
  const createdAlbums = await prisma.album.createMany({
    data: albums.map(album => ({
      title: album.title,
      artist: album.artist,
      artUrl: album.artUrl || null,
      isInitial: true,
      initialLiked: album.liked,
      score: album.liked ? 7.0 : 3.0, // Initial scores based on like/dislike
    })),
  });
  
  return await getInitialAlbums();
}

export async function resetDatabase(): Promise<void> {
  await prisma.comparison.deleteMany({});
  await prisma.album.deleteMany({});
}

// Review operations
export async function getReviewByAlbumId(albumId: string) {
  return await prisma.review.findFirst({
    where: { albumId },
  });
}

export async function getAllReviews() {
  return await prisma.review.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function createReview(data: {
  albumId?: string;
  title: string;
  artist: string;
  artUrl?: string;
  releaseDate?: string;
  genre?: string;
  description?: string;
  note: string;
}) {
  // Check if review already exists for this album (by title and artist)
  const existing = await prisma.review.findFirst({
    where: {
      title: data.title,
      artist: data.artist,
    },
  });

  if (existing) {
    // Update existing review
    return await prisma.review.update({
      where: { id: existing.id },
      data: {
        albumId: data.albumId || existing.albumId,
        artUrl: data.artUrl || existing.artUrl,
        releaseDate: data.releaseDate || existing.releaseDate,
        genre: data.genre || existing.genre,
        description: data.description || existing.description,
        note: data.note,
        updatedAt: new Date(),
      },
    });
  }

  // Create new review
  return await prisma.review.create({
    data: {
      albumId: data.albumId || null,
      title: data.title,
      artist: data.artist,
      artUrl: data.artUrl || null,
      releaseDate: data.releaseDate || null,
      genre: data.genre || null,
      description: data.description || null,
      note: data.note,
    },
  });
}

export async function updateReview(id: string, note: string) {
  return await prisma.review.update({
    where: { id },
    data: { note, updatedAt: new Date() },
  });
}

export async function deleteReview(id: string) {
  await prisma.review.delete({
    where: { id },
  });
}