import { Injectable, computed } from '@angular/core';
import { VideoService } from './video.service';
import { PromptService } from './prompt.service';
import { DashboardStats } from '../models/stats.model';

@Injectable({
  providedIn: 'root'
})
export class StatsService {

  constructor(
    private videoService: VideoService,
    private promptService: PromptService
  ) {}

  getDashboardStats = computed<DashboardStats>(() => {
    const videos = this.videoService.getVideos()();
    const prompts = this.promptService.getPrompts()();

    const totalVideos = videos.length;
    const totalViews = videos.reduce((sum, video) => sum + video.views, 0);
    const totalLikes = videos.reduce((sum, video) => sum + video.likes, 0);
    const totalComments = videos.reduce((sum, video) => sum + video.comments, 0);

    const averageViews = totalVideos > 0 ? Math.round(totalViews / totalVideos) : 0;
    const averageLikes = totalVideos > 0 ? Math.round(totalLikes / totalVideos) : 0;

    // Find best prompt (highest success rate with at least 1 use)
    const bestPrompt = prompts
      .filter(p => p.usedCount > 0)
      .sort((a, b) => b.successRate - a.successRate)[0];

    // Find most viewed video
    const mostViewedVideo = videos
      .sort((a, b) => b.views - a.views)[0];

    // Calculate videos this week/month
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const videosThisWeek = videos.filter(v => 
      new Date(v.publishDate) >= oneWeekAgo
    ).length;

    const videosThisMonth = videos.filter(v => 
      new Date(v.publishDate) >= oneMonthAgo
    ).length;

    // Calculate growth rate (simplified: month over month)
    const twoMonthsAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const videosLastMonth = videos.filter(v => {
      const date = new Date(v.publishDate);
      return date >= twoMonthsAgo && date < oneMonthAgo;
    }).length;

    const growthRate = videosLastMonth > 0 
      ? Math.round(((videosThisMonth - videosLastMonth) / videosLastMonth) * 100)
      : videosThisMonth > 0 ? 100 : 0;

    return {
      totalVideos,
      totalViews,
      totalLikes,
      totalComments,
      averageViews,
      averageLikes,
      bestPrompt: bestPrompt ? {
        title: bestPrompt.title,
        successRate: bestPrompt.successRate
      } : undefined,
      mostViewedVideo: mostViewedVideo ? {
        title: mostViewedVideo.title,
        views: mostViewedVideo.views
      } : undefined,
      videosThisWeek,
      videosThisMonth,
      growthRate
    };
  });

  getVideoGrowthData(days: number = 30) {
    const videos = this.videoService.getVideos()();
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const data: { date: string; videos: number; views: number }[] = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      
      const videosOnDate = videos.filter(v => {
        const publishDate = new Date(v.publishDate);
        return publishDate.toISOString().split('T')[0] === dateStr;
      });

      data.push({
        date: dateStr,
        videos: videosOnDate.length,
        views: videosOnDate.reduce((sum, v) => sum + v.views, 0)
      });
    }

    return data;
  }

  getTopPerformingHashtags(limit: number = 10) {
    const videos = this.videoService.getVideos()();
    const hashtagStats: Record<string, { count: number; totalViews: number; totalLikes: number }> = {};

    videos.forEach(video => {
      video.hashtags.forEach(hashtag => {
        if (!hashtagStats[hashtag]) {
          hashtagStats[hashtag] = { count: 0, totalViews: 0, totalLikes: 0 };
        }
        hashtagStats[hashtag].count++;
        hashtagStats[hashtag].totalViews += video.views;
        hashtagStats[hashtag].totalLikes += video.likes;
      });
    });

    return Object.entries(hashtagStats)
      .map(([hashtag, stats]) => ({
        hashtag,
        count: stats.count,
        averageViews: Math.round(stats.totalViews / stats.count),
        averageLikes: Math.round(stats.totalLikes / stats.count),
        totalEngagement: stats.totalViews + stats.totalLikes
      }))
      .sort((a, b) => b.totalEngagement - a.totalEngagement)
      .slice(0, limit);
  }

  getCategoryPerformance() {
    const prompts = this.promptService.getPrompts()();
    const categoryStats: Record<string, { 
      count: number; 
      totalUsage: number; 
      averageSuccessRate: number; 
    }> = {};

    prompts.forEach(prompt => {
      if (!categoryStats[prompt.category]) {
        categoryStats[prompt.category] = {
          count: 0,
          totalUsage: 0,
          averageSuccessRate: 0
        };
      }
      
      categoryStats[prompt.category].count++;
      categoryStats[prompt.category].totalUsage += prompt.usedCount;
      categoryStats[prompt.category].averageSuccessRate += prompt.successRate;
    });

    return Object.entries(categoryStats)
      .map(([category, stats]) => ({
        category,
        promptCount: stats.count,
        totalUsage: stats.totalUsage,
        averageSuccessRate: Math.round((stats.averageSuccessRate / stats.count) * 10) / 10
      }))
      .sort((a, b) => b.averageSuccessRate - a.averageSuccessRate);
  }
}