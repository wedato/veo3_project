export interface DashboardStats {
  totalVideos: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  averageViews: number;
  averageLikes: number;
  bestPrompt?: {
    title: string;
    successRate: number;
  };
  mostViewedVideo?: {
    title: string;
    views: number;
  };
  videosThisWeek: number;
  videosThisMonth: number;
  growthRate: number;
}