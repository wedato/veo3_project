import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatGridListModule } from '@angular/material/grid-list';
import { VideoService } from '../../services/video.service';
import { PromptService } from '../../services/prompt.service';
import { StatsService } from '../../services/stats.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatGridListModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  private videoService = inject(VideoService);
  private promptService = inject(PromptService);
  private statsService = inject(StatsService);

  stats = this.statsService.getDashboardStats;

  statCards = computed(() => [
    {
      title: 'Total Videos',
      value: this.stats().totalVideos,
      icon: 'video_library',
      color: 'primary'
    },
    {
      title: 'Total Views',
      value: this.formatNumber(this.stats().totalViews),
      icon: 'visibility',
      color: 'accent'
    },
    {
      title: 'Total Likes',
      value: this.formatNumber(this.stats().totalLikes),
      icon: 'favorite',
      color: 'warn'
    },
    {
      title: 'Average Views',
      value: this.formatNumber(this.stats().averageViews),
      icon: 'trending_up',
      color: 'primary'
    }
  ]);

  formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }
}
