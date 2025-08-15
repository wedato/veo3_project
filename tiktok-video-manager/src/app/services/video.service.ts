import { Injectable, signal } from '@angular/core';
import { Video } from '../models/video.model';

@Injectable({
  providedIn: 'root'
})
export class VideoService {
  private readonly STORAGE_KEY = 'tiktok_videos';
  private videos = signal<Video[]>([]);

  constructor() {
    this.loadVideos();
  }

  getVideos() {
    return this.videos.asReadonly();
  }

  addVideo(video: Omit<Video, 'id' | 'createdDate'>): Video {
    const newVideo: Video = {
      ...video,
      id: this.generateId(),
      createdDate: new Date()
    };
    
    this.videos.update(videos => [...videos, newVideo]);
    this.saveVideos();
    return newVideo;
  }

  updateVideo(id: string, updates: Partial<Video>): Video | null {
    const updatedVideos = this.videos().map(video => 
      video.id === id ? { ...video, ...updates } : video
    );
    
    const updatedVideo = updatedVideos.find(v => v.id === id);
    if (updatedVideo) {
      this.videos.set(updatedVideos);
      this.saveVideos();
    }
    
    return updatedVideo || null;
  }

  deleteVideo(id: string): boolean {
    const initialLength = this.videos().length;
    this.videos.update(videos => videos.filter(v => v.id !== id));
    
    if (this.videos().length < initialLength) {
      this.saveVideos();
      return true;
    }
    return false;
  }

  getVideoById(id: string): Video | undefined {
    return this.videos().find(v => v.id === id);
  }

  getVideosByStatus(status: Video['status']): Video[] {
    return this.videos().filter(v => v.status === status);
  }

  searchVideos(query: string): Video[] {
    const lowerQuery = query.toLowerCase();
    return this.videos().filter(video =>
      video.title.toLowerCase().includes(lowerQuery) ||
      video.prompt.toLowerCase().includes(lowerQuery) ||
      video.hashtags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  private loadVideos(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const videos = JSON.parse(stored).map((video: any) => ({
          ...video,
          publishDate: new Date(video.publishDate),
          createdDate: new Date(video.createdDate)
        }));
        this.videos.set(videos);
      }
    } catch (error) {
      console.error('Error loading videos from localStorage:', error);
    }
  }

  private saveVideos(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.videos()));
    } catch (error) {
      console.error('Error saving videos to localStorage:', error);
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}