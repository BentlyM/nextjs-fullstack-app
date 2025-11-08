export interface Album {
  id: string;
  title: string;
  artist: string;
  art: string;
}

export interface Review {
  id: string;
  albumId: string;
  stars: number;
  note: string;
  createdAt: string;
}

export interface NewsItem {
  id: string;
  type: "news";
  title: string;
  source: string;
}

export interface FriendReview {
  id: string;
  name: string;
  avatar: string;
  albumId: string;
  stars: number;
  note: string;
}

export interface FeedItem {
  kind: "news" | "friend" | "me";
  id: string;
  title?: string;
  source?: string;
  who?: string;
  avatar?: string | null;
  album?: Album;
  stars?: number;
  note?: string;
  when?: string;
}

export interface Database {
  theme: "light" | "dark";
  reviews: Review[];
}

