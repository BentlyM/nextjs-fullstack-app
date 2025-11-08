import { Album, NewsItem, FriendReview } from "./types";

export const CATALOG: Album[] = [
  { id: "blonde", title: "Blonde", artist: "Frank Ocean", art: "/images/blonde.jpg" },
  { id: "ram", title: "Random Access Memories", artist: "Daft Punk", art: "/images/ram.jpg" },
  { id: "midnights", title: "Midnights", artist: "Taylor Swift", art: "/images/midnights.jpg" },
  { id: "ldr", title: "Born to Die / Americana", artist: "Lana Del Rey", art: "/images/ldr.jpg" },
  { id: "zeppelin", title: "Led Zeppelin IV", artist: "Led Zeppelin", art: "/images/zeppelin.jpg" },
];

export const NEWS: NewsItem[] = [
  { id: "n1", type: "news", title: "Pitchfork names Blonde a defining album of the 2010s", source: "Pitchfork" },
  { id: "n2", type: "news", title: "Taylor Swift teases new vault tracks", source: "Billboard" },
];

export const FRIENDS: FriendReview[] = [
  { id: "f1", name: "Ava", avatar: "https://randomuser.me/api/portraits/women/1.jpg", albumId: "blonde", stars: 5, note: "Timeless. 'Nights' on repeat." },
  { id: "f2", name: "Rafael", avatar: "https://randomuser.me/api/portraits/men/3.jpg", albumId: "ram", stars: 4, note: "Daft magic, perfect production." },
];

export const searchCatalog = (query: string): Album[] => {
  const q = query.toLowerCase();
  return CATALOG.filter((album) => 
    album.title.toLowerCase().includes(q) || 
    album.artist.toLowerCase().includes(q)
  );
};

export const formatDate = (iso: string): string => {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
};
