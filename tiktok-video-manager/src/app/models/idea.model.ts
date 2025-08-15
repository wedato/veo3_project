export interface Idea {
  id: string;
  title: string;
  description: string;
  status: 'idea' | 'creating' | 'published';
  createdDate: Date;
  updatedDate?: Date;
  estimatedViews?: number;
  priority: 'low' | 'medium' | 'high';
  tags: string[];
  notes?: string;
  relatedPromptId?: string;
  relatedVideoId?: string;
}