export interface Prompt {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  successRate: number;
  usedCount: number;
  createdDate: Date;
  lastUsedDate?: Date;
  averageViews?: number;
  averageLikes?: number;
  isTemplate: boolean;
}