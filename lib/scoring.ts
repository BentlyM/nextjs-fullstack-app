/**
 * Scoring algorithm for the album comparison system
 * Based on Elo-like rating system adapted for 0-10 scale
 */

import type { Album, Comparison } from './album-types';

/**
 * Calculate the initial score for an album based on initial like/dislike
 */
export function getInitialScore(liked: boolean): number {
  // Liked albums start at 7.0, disliked at 3.0
  return liked ? 7.0 : 3.0;
}

/**
 * Calculate score for a new album based on comparisons
 * Uses a modified Elo system scaled to 0-10
 */
export function calculateAlbumScore(
  newAlbum: Album,
  comparisons: Comparison[],
  allAlbums: Album[]
): number {
  if (comparisons.length === 0) {
    return 5.0; // Default middle score
  }

  // Create a map of album scores for quick lookup
  const albumScores = new Map<string, number>();
  allAlbums.forEach(album => {
    albumScores.set(album.id, album.score);
  });

  // Calculate win rate and average opponent score
  let wins = 0;
  let totalOpponentScore = 0;
  let validComparisons = 0;

  comparisons.forEach(comp => {
    const opponentId = comp.album1Id === newAlbum.id ? comp.album2Id : comp.album1Id;
    const opponentScore = albumScores.get(opponentId);
    
    if (opponentScore !== undefined) {
      totalOpponentScore += opponentScore;
      validComparisons++;
      
      if (comp.winnerId === newAlbum.id) {
        wins++;
      }
    }
  });

  if (validComparisons === 0) {
    return 5.0;
  }

  const winRate = wins / validComparisons;
  const avgOpponentScore = totalOpponentScore / validComparisons;

  // Calculate the new score based on win rate and opponent strength
  // If you beat strong opponents, you get a higher score
  // If you lose to weak opponents, you get a lower score
  let newScore = avgOpponentScore + (winRate - 0.5) * 4.0;

  // Apply some smoothing based on number of comparisons
  // Less comparisons = more conservative scoring (closer to 5.0)
  const confidence = Math.min(validComparisons / 5, 1); // Full confidence at 5 comparisons
  newScore = 5.0 + (newScore - 5.0) * confidence;

  // Clamp to 0-10 range and round to 1 decimal place
  return Math.round(Math.max(0, Math.min(10, newScore)) * 10) / 10;
}

/**
 * Recalculate all album scores based on all comparisons
 * This provides a more accurate global ranking
 */
export function recalculateAllScores(
  albums: Album[],
  comparisons: Comparison[]
): Map<string, number> {
  const scores = new Map<string, number>();
  
  // Initialize scores based on initial ratings or default
  albums.forEach(album => {
    if (album.isInitial && album.initialLiked !== null) {
      scores.set(album.id, getInitialScore(album.initialLiked));
    } else {
      scores.set(album.id, 5.0); // Default middle score
    }
  });

  // Create adjacency list for comparisons
  const albumComparisons = new Map<string, Comparison[]>();
  albums.forEach(album => {
    albumComparisons.set(album.id, []);
  });

  comparisons.forEach(comp => {
    const album1Comps = albumComparisons.get(comp.album1Id);
    const album2Comps = albumComparisons.get(comp.album2Id);
    
    if (album1Comps) album1Comps.push(comp);
    if (album2Comps) album2Comps.push(comp);
  });

  // Iterative score adjustment (similar to PageRank)
  // Run multiple iterations to converge on stable scores
  const maxIterations = 10;
  const dampingFactor = 0.85;

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    const newScores = new Map<string, number>();

    albums.forEach(album => {
      const albumComps = albumComparisons.get(album.id) || [];
      
      if (albumComps.length === 0) {
        // Keep initial score if no comparisons
        newScores.set(album.id, scores.get(album.id) || 5.0);
        return;
      }

      let totalScore = 0;
      let totalWeight = 0;

      albumComps.forEach(comp => {
        const opponentId = comp.album1Id === album.id ? comp.album2Id : comp.album1Id;
        const opponentScore = scores.get(opponentId) || 5.0;
        
        // Weight based on whether this album won or lost
        const weight = comp.winnerId === album.id ? 1.2 : 0.8;
        
        totalScore += opponentScore * weight;
        totalWeight += 1;
      });

      // Calculate new score with damping
      let newScore = totalScore / totalWeight;
      
      // Apply damping to prevent wild swings
      const currentScore = scores.get(album.id) || 5.0;
      newScore = currentScore * (1 - dampingFactor) + newScore * dampingFactor;

      // If it's an initial album, bias towards initial preference
      if (album.isInitial && album.initialLiked !== null) {
        const initialScore = getInitialScore(album.initialLiked);
        newScore = newScore * 0.7 + initialScore * 0.3;
      }

      // Clamp and round
      newScore = Math.round(Math.max(0, Math.min(10, newScore)) * 10) / 10;
      newScores.set(album.id, newScore);
    });

    // Update scores for next iteration
    newScores.forEach((score, id) => {
      scores.set(id, score);
    });
  }

  return scores;
}

/**
 * Select the best albums for comparison with a new album
 * Returns up to 5 albums that will give the most information
 */
export function selectComparisonAlbums(
  existingAlbums: Album[],
  maxComparisons: number = 5
): Album[] {
  if (existingAlbums.length <= maxComparisons) {
    return [...existingAlbums];
  }

  // Sort albums by score to get a good distribution
  const sorted = [...existingAlbums].sort((a, b) => a.score - b.score);
  
  // Select albums at different score levels for better calibration
  const indices = [];
  const step = (sorted.length - 1) / (maxComparisons - 1);
  
  for (let i = 0; i < maxComparisons; i++) {
    const index = Math.round(i * step);
    indices.push(index);
  }

  // Get the selected albums and shuffle them
  const selected = indices.map(i => sorted[i]);
  
  // Shuffle to randomize presentation order
  for (let i = selected.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [selected[i], selected[j]] = [selected[j], selected[i]];
  }

  return selected;
}
