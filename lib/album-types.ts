// Types for the album comparison system

export interface Album {
  id: string;
  title: string;
  artist: string;
  artUrl: string | null;
  score: number; // 0.0 to 10.0 with 1 decimal place
  isInitial: boolean; // True for the first 5 albums
  initialLiked: boolean | null; // For initial albums: true = liked, false = disliked
  addedAt: Date;
}

export interface Comparison {
  id: string;
  album1Id: string;
  album2Id: string;
  winnerId: string;
  createdAt: Date;
}

export interface AlbumWithComparisons extends Album {
  comparisons: {
    wins: number;
    losses: number;
    total: number;
  };
}

export interface ComparisonSession {
  newAlbum: Album;
  comparisonsCompleted: number;
  maxComparisons: number;
  currentComparisonAlbum: Album | null;
  comparisonQueue: Album[];
}

export interface InitialSetupState {
  albumsAdded: Album[];
  currentStep: number;
  totalSteps: number;
}

export type SetupPhase = 'initial' | 'comparison' | 'complete';

export interface AppState {
  phase: SetupPhase;
  albums: Album[];
  comparisons: Comparison[];
}
