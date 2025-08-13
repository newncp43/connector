// src/types/tiktok.ts
import { Timestamp } from 'firebase/firestore';

export interface TikTokComment {
  id: string;
  text: string;
  likes: number;
  liked: boolean;
  create_time: string;          // unix timestamp as string (e.g. "1754636409.607")
  createdDate: Timestamp;       // Firestore Timestamp
  from: {
    id: string;
    name: string;
    avatar?: string;
  };
  video_id: string;
  replies: TikTokComment[];     // nested replies
  parent_comment_id?: string;
  pinned?: boolean;
  status?: string;
  owner?: boolean;
  unique_identifier?: string;
}

export interface TikTokVideo {
  audience_countries?: unknown[];       // เดิม any[] → unknown[]
  average_time_watched?: number;
  caption?: string;
  comments?: number;
  create_time?: string;
  createdDate?: Timestamp;
  embed_url?: string;
  from?: {
    name: string;
    id: string;
    avatar?: string;
  };
  full_video_watched_rate?: number;
  id?: string;
  item_id?: string;
  likes?: number;
  reach?: number;
  share_url?: string;
  shares?: number;
  thumbnail_url?: string;
  total_time_watched?: number;
  video_duration?: number;
  video_views?: number;
  [key: string]: unknown;       // เดิม any → unknown
}