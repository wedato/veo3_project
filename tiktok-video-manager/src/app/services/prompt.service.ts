import { Injectable, signal } from '@angular/core';
import { Prompt } from '../models/prompt.model';

@Injectable({
  providedIn: 'root'
})
export class PromptService {
  private readonly STORAGE_KEY = 'tiktok_prompts';
  private prompts = signal<Prompt[]>([]);

  constructor() {
    this.loadPrompts();
    this.initializeDefaultPrompts();
  }

  getPrompts() {
    return this.prompts;
  }

  addPrompt(prompt: Omit<Prompt, 'id' | 'createdDate' | 'usedCount' | 'successRate'>): Prompt {
    const newPrompt: Prompt = {
      ...prompt,
      id: this.generateId(),
      createdDate: new Date(),
      usedCount: 0,
      successRate: 0
    };
    
    this.prompts.update(prompts => [...prompts, newPrompt]);
    this.savePrompts();
    return newPrompt;
  }

  updatePrompt(id: string, updates: Partial<Prompt>): Prompt | null {
    const updatedPrompts = this.prompts().map(prompt => 
      prompt.id === id ? { ...prompt, ...updates } : prompt
    );
    
    const updatedPrompt = updatedPrompts.find(p => p.id === id);
    if (updatedPrompt) {
      this.prompts.set(updatedPrompts);
      this.savePrompts();
    }
    
    return updatedPrompt || null;
  }

  deletePrompt(id: string): boolean {
    const initialLength = this.prompts().length;
    this.prompts.update(prompts => prompts.filter(p => p.id !== id));
    
    if (this.prompts().length < initialLength) {
      this.savePrompts();
      return true;
    }
    return false;
  }

  getPromptById(id: string): Prompt | undefined {
    return this.prompts().find(p => p.id === id);
  }

  getPromptsByCategory(category: string): Prompt[] {
    return this.prompts().filter(p => p.category === category);
  }

  searchPrompts(query: string): Prompt[] {
    const lowerQuery = query.toLowerCase();
    return this.prompts().filter(prompt =>
      prompt.title.toLowerCase().includes(lowerQuery) ||
      prompt.content.toLowerCase().includes(lowerQuery) ||
      prompt.category.toLowerCase().includes(lowerQuery) ||
      prompt.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  incrementUsageCount(id: string): void {
    this.updatePrompt(id, { 
      usedCount: (this.getPromptById(id)?.usedCount || 0) + 1,
      lastUsedDate: new Date()
    });
  }

  updateSuccessRate(id: string, views: number, likes: number): void {
    const prompt = this.getPromptById(id);
    if (prompt) {
      const currentAvgViews = prompt.averageViews || 0;
      const currentAvgLikes = prompt.averageLikes || 0;
      const usedCount = prompt.usedCount;

      const newAvgViews = ((currentAvgViews * (usedCount - 1)) + views) / usedCount;
      const newAvgLikes = ((currentAvgLikes * (usedCount - 1)) + likes) / usedCount;
      
      // Simple success rate calculation based on engagement
      const successRate = Math.min(100, (newAvgLikes / Math.max(newAvgViews, 1)) * 100);

      this.updatePrompt(id, {
        averageViews: newAvgViews,
        averageLikes: newAvgLikes,
        successRate: Math.round(successRate * 10) / 10
      });
    }
  }

  getCategories(): string[] {
    const categories = new Set(this.prompts().map(p => p.category));
    return Array.from(categories).sort();
  }

  private loadPrompts(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const prompts = JSON.parse(stored).map((prompt: any) => ({
          ...prompt,
          createdDate: new Date(prompt.createdDate),
          lastUsedDate: prompt.lastUsedDate ? new Date(prompt.lastUsedDate) : undefined
        }));
        this.prompts.set(prompts);
      }
    } catch (error) {
      console.error('Error loading prompts from localStorage:', error);
    }
  }

  private savePrompts(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.prompts()));
    } catch (error) {
      console.error('Error saving prompts to localStorage:', error);
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private initializeDefaultPrompts(): void {
    if (this.prompts().length === 0) {
      const defaultPrompts = [
        {
          title: 'Morning Coffee Routine',
          content: 'Person making their perfect morning coffee with steam and warm lighting',
          category: 'Lifestyle',
          tags: ['morning', 'coffee', 'routine'],
          isTemplate: true
        },
        {
          title: 'Quick Recipe Demo',
          content: 'Fast-paced cooking demonstration with ingredients and final result',
          category: 'Food',
          tags: ['cooking', 'recipe', 'food'],
          isTemplate: true
        },
        {
          title: 'Before/After Transformation',
          content: 'Split screen showing dramatic before and after comparison',
          category: 'Transformation',
          tags: ['before-after', 'transformation', 'dramatic'],
          isTemplate: true
        }
      ];

      defaultPrompts.forEach(prompt => this.addPrompt(prompt));
    }
  }
}