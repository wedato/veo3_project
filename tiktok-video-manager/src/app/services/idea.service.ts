import { Injectable, signal } from '@angular/core';
import { Idea } from '../models/idea.model';

@Injectable({
  providedIn: 'root'
})
export class IdeaService {
  private readonly STORAGE_KEY = 'tiktok_ideas';
  private ideas = signal<Idea[]>([]);

  constructor() {
    this.loadIdeas();
    this.initializeDefaultIdeas();
  }

  getIdeas() {
    return this.ideas;
  }

  addIdea(idea: Omit<Idea, 'id' | 'createdDate'>): Idea {
    const newIdea: Idea = {
      ...idea,
      id: this.generateId(),
      createdDate: new Date()
    };
    
    this.ideas.update(ideas => [...ideas, newIdea]);
    this.saveIdeas();
    return newIdea;
  }

  updateIdea(id: string, updates: Partial<Idea>): Idea | null {
    const updatedIdeas = this.ideas().map(idea => 
      idea.id === id ? { ...idea, ...updates, updatedDate: new Date() } : idea
    );
    
    const updatedIdea = updatedIdeas.find(i => i.id === id);
    if (updatedIdea) {
      this.ideas.set(updatedIdeas);
      this.saveIdeas();
    }
    
    return updatedIdea || null;
  }

  deleteIdea(id: string): boolean {
    const initialLength = this.ideas().length;
    this.ideas.update(ideas => ideas.filter(i => i.id !== id));
    
    if (this.ideas().length < initialLength) {
      this.saveIdeas();
      return true;
    }
    return false;
  }

  getIdeaById(id: string): Idea | undefined {
    return this.ideas().find(i => i.id === id);
  }

  getIdeasByStatus(status: Idea['status']): Idea[] {
    return this.ideas().filter(i => i.status === status);
  }

  getIdeasByPriority(priority: Idea['priority']): Idea[] {
    return this.ideas().filter(i => i.priority === priority);
  }

  searchIdeas(query: string): Idea[] {
    const lowerQuery = query.toLowerCase();
    return this.ideas().filter(idea =>
      idea.title.toLowerCase().includes(lowerQuery) ||
      idea.description.toLowerCase().includes(lowerQuery) ||
      idea.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      (idea.notes && idea.notes.toLowerCase().includes(lowerQuery))
    );
  }

  moveToNextStatus(id: string): Idea | null {
    const idea = this.getIdeaById(id);
    if (!idea) return null;

    let nextStatus: Idea['status'];
    switch (idea.status) {
      case 'idea':
        nextStatus = 'creating';
        break;
      case 'creating':
        nextStatus = 'published';
        break;
      case 'published':
        return idea; // Already at final status
      default:
        return idea;
    }

    return this.updateIdea(id, { status: nextStatus });
  }

  getStats() {
    const ideas = this.ideas();
    return {
      total: ideas.length,
      ideas: ideas.filter(i => i.status === 'idea').length,
      creating: ideas.filter(i => i.status === 'creating').length,
      published: ideas.filter(i => i.status === 'published').length,
      highPriority: ideas.filter(i => i.priority === 'high').length,
      mediumPriority: ideas.filter(i => i.priority === 'medium').length,
      lowPriority: ideas.filter(i => i.priority === 'low').length,
    };
  }

  private loadIdeas(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const ideas = JSON.parse(stored).map((idea: any) => ({
          ...idea,
          createdDate: new Date(idea.createdDate),
          updatedDate: idea.updatedDate ? new Date(idea.updatedDate) : undefined
        }));
        this.ideas.set(ideas);
      }
    } catch (error) {
      console.error('Error loading ideas from localStorage:', error);
    }
  }

  private saveIdeas(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.ideas()));
    } catch (error) {
      console.error('Error saving ideas to localStorage:', error);
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private initializeDefaultIdeas(): void {
    if (this.ideas().length === 0) {
      const defaultIdeas = [
        {
          title: 'Routine matinale productive',
          description: 'Montrer ma routine matinale avec des tips pour être plus productif',
          status: 'idea' as const,
          priority: 'high' as const,
          tags: ['lifestyle', 'productivité', 'morning'],
          notes: 'Filmer avec lumière naturelle, musique douce',
          estimatedViews: 50000
        },
        {
          title: 'Recette café glacé viral',
          description: 'Créer une recette de café glacé aesthetic qui va cartonner',
          status: 'creating' as const,
          priority: 'high' as const,
          tags: ['food', 'café', 'viral', 'aesthetic'],
          notes: 'Déjà filmé, en cours de montage'
        },
        {
          title: 'Transformation workspace',
          description: 'Before/after de mon setup workspace avec des astuces déco',
          status: 'published' as const,
          priority: 'medium' as const,
          tags: ['transformation', 'déco', 'workspace'],
          estimatedViews: 75000
        }
      ];

      defaultIdeas.forEach(idea => this.addIdea(idea));
    }
  }
}