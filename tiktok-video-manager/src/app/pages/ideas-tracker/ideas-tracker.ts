import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatMenuModule } from '@angular/material/menu';
import { IdeaService } from '../../services/idea.service';
import { Idea } from '../../models/idea.model';

@Component({
  selector: 'app-ideas-tracker',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTabsModule,
    MatBadgeModule,
    MatProgressBarModule,
    MatMenuModule
  ],
  templateUrl: './ideas-tracker.html',
  styleUrl: './ideas-tracker.scss'
})
export class IdeasTracker {
  private ideaService = inject(IdeaService);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  ideas = this.ideaService.getIdeas();
  searchTerm = signal('');
  selectedStatus = signal<Idea['status'] | 'all'>('all');
  selectedPriority = signal<Idea['priority'] | 'all'>('all');
  showAddForm = signal(false);

  stats = computed(() => this.ideaService.getStats());

  filteredIdeas = computed(() => {
    let filtered: Idea[];
    
    if (this.searchTerm()) {
      filtered = this.ideaService.searchIdeas(this.searchTerm());
    } else {
      filtered = this.ideas();
    }
    
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter((idea: Idea) => idea.status === this.selectedStatus());
    }
    
    if (this.selectedPriority() !== 'all') {
      filtered = filtered.filter((idea: Idea) => idea.priority === this.selectedPriority());
    }
    
    return filtered.sort((a: Idea, b: Idea) => {
      // Sort by priority first (high > medium > low), then by date
      const priorityOrder: Record<Idea['priority'], number> = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
    });
  });

  ideaForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    priority: ['medium', Validators.required],
    tags: [''],
    notes: [''],
    estimatedViews: [null]
  });

  statusConfig = {
    idea: { label: 'Idée', icon: 'lightbulb', color: 'primary' },
    creating: { label: 'En création', icon: 'movie_creation', color: 'accent' },
    published: { label: 'Publié', icon: 'check_circle', color: 'success' }
  };

  priorityConfig = {
    high: { label: 'Haute', color: 'warn' },
    medium: { label: 'Moyenne', color: 'accent' },
    low: { label: 'Basse', color: 'primary' }
  };

  onSearch(event: any) {
    this.searchTerm.set(event.target.value);
  }

  onStatusChange(status: Idea['status'] | 'all') {
    this.selectedStatus.set(status);
  }

  onPriorityChange(priority: Idea['priority'] | 'all') {
    this.selectedPriority.set(priority);
  }

  toggleAddForm() {
    this.showAddForm.update(show => !show);
    if (!this.showAddForm()) {
      this.ideaForm.reset({ priority: 'medium' });
    }
  }

  onSubmit() {
    if (this.ideaForm.valid) {
      const formValue = this.ideaForm.value;
      const tags = formValue.tags ? 
        formValue.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : 
        [];

      const newIdea = {
        title: formValue.title!,
        description: formValue.description!,
        status: 'idea' as const,
        priority: formValue.priority as Idea['priority'],
        tags,
        notes: formValue.notes || undefined,
        estimatedViews: formValue.estimatedViews || undefined
      };

      this.ideaService.addIdea(newIdea);
      
      this.snackBar.open('Idée ajoutée avec succès!', 'Fermer', {
        duration: 3000,
        panelClass: ['success-snackbar']
      });
      
      this.toggleAddForm();
    }
  }

  moveToNextStatus(idea: Idea) {
    const updated = this.ideaService.moveToNextStatus(idea.id);
    if (updated && updated.status !== idea.status) {
      const statusLabel = this.statusConfig[updated.status].label;
      this.snackBar.open(`Idée déplacée vers "${statusLabel}"`, 'Fermer', {
        duration: 2000,
        panelClass: ['success-snackbar']
      });
    }
  }

  deleteIdea(idea: Idea) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer "${idea.title}"?`)) {
      this.ideaService.deleteIdea(idea.id);
      this.snackBar.open('Idée supprimée', 'Fermer', {
        duration: 3000
      });
    }
  }

  updatePriority(idea: Idea, newPriority: Idea['priority']) {
    this.ideaService.updateIdea(idea.id, { priority: newPriority });
    this.snackBar.open('Priorité mise à jour', 'Fermer', {
      duration: 2000
    });
  }

  getProgressPercentage(): number {
    const stats = this.stats();
    if (stats.total === 0) return 0;
    return Math.round((stats.published / stats.total) * 100);
  }

  getStatusIcon(status: Idea['status']): string {
    return this.statusConfig[status].icon;
  }

  getStatusLabel(status: Idea['status']): string {
    return this.statusConfig[status].label;
  }

  getPriorityColor(priority: Idea['priority']): string {
    return this.priorityConfig[priority].color;
  }

  formatViews(views: number | undefined): string {
    if (!views) return 'N/A';
    if (views >= 1000000) {
      return (views / 1000000).toFixed(1) + 'M';
    } else if (views >= 1000) {
      return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
  }
}
