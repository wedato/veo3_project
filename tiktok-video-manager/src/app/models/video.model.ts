export interface Video {
  id: string;
  title: string;
  prompt: string;
  tiktokUrl?: string;
  views: number;
  likes: number;
  comments: number;
  publishDate: Date;
  hashtags: string[];
  createdDate: Date;
  thumbnailUrl?: string;
  duration?: number;
  status: 'draft' | 'published' | 'archived';
}