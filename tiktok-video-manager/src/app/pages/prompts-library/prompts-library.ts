import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { PromptService } from '../../services/prompt.service';
import { Prompt } from '../../models/prompt.model';

@Component({
  selector: 'app-prompts-library',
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
    MatDialogModule,
    MatSnackBarModule,
    MatDividerModule
  ],
  templateUrl: './prompts-library.html',
  styleUrl: './prompts-library.scss'
})
export class PromptsLibrary {
  private promptService = inject(PromptService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  prompts = this.promptService.getPrompts();
  searchTerm = signal('');
  selectedCategory = signal('all');

  categories = computed(() => {
    const cats = ['all', ...this.promptService.getCategories()];
    return cats;
  });

  filteredPrompts = computed(() => {
    let filtered: Prompt[];
    
    if (this.searchTerm()) {
      filtered = this.promptService.searchPrompts(this.searchTerm());
    } else {
      // Start with all prompts
      filtered = this.prompts();
    }
    
    if (this.selectedCategory() !== 'all') {
      filtered = filtered.filter((p: Prompt) => p.category === this.selectedCategory());
    }
    
    return filtered.sort((a: Prompt, b: Prompt) => b.successRate - a.successRate);
  });

  showAddForm = signal(false);

  promptForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    content: ['', [Validators.required, Validators.minLength(10)]],
    category: ['', Validators.required],
    tags: [''],
    isTemplate: [false]
  });

  onSearch(event: any) {
    this.searchTerm.set(event.target.value);
  }

  onCategoryChange(category: string) {
    this.selectedCategory.set(category);
  }

  toggleAddForm() {
    this.showAddForm.update(show => !show);
    if (!this.showAddForm()) {
      this.promptForm.reset();
    }
  }

  onSubmit() {
    if (this.promptForm.valid) {
      const formValue = this.promptForm.value;
      const tags = formValue.tags ? 
        formValue.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : 
        [];

      const newPrompt = {
        title: formValue.title!,
        content: formValue.content!,
        category: formValue.category!,
        tags,
        isTemplate: formValue.isTemplate || false
      };

      this.promptService.addPrompt(newPrompt);
      
      this.snackBar.open('Prompt ajouté avec succès!', 'Fermer', {
        duration: 3000,
        panelClass: ['success-snackbar']
      });
      
      this.toggleAddForm();
    }
  }

  deletePrompt(prompt: Prompt) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer "${prompt.title}"?`)) {
      this.promptService.deletePrompt(prompt.id);
      this.snackBar.open('Prompt supprimé', 'Fermer', {
        duration: 3000
      });
    }
  }

  usePrompt(prompt: Prompt) {
    this.promptService.incrementUsageCount(prompt.id);
    this.snackBar.open(`Prompt "${prompt.title}" utilisé!`, 'Fermer', {
      duration: 2000,
      panelClass: ['success-snackbar']
    });
  }

  copyToClipboard(content: string) {
    navigator.clipboard.writeText(content).then(() => {
      this.snackBar.open('Prompt copié dans le presse-papier', 'Fermer', {
        duration: 2000
      });
    });
  }

  getSuccessRateColor(rate: number): string {
    if (rate >= 80) return 'success';
    if (rate >= 60) return 'warning';
    return 'accent';
  }
}
