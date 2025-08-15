import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { VideoService } from '../../services/video.service';
import { IdeaService } from '../../services/idea.service';
import { Video } from '../../models/video.model';
import { Idea } from '../../models/idea.model';

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: Date;
  type: 'video' | 'idea' | 'planning';
  status: 'scheduled' | 'published' | 'draft';
  priority: 'high' | 'medium' | 'low';
  estimatedViews?: number;
  tags: string[];
  videoId?: string;
  ideaId?: string;
}

@Component({
  selector: 'app-calendar',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTabsModule,
    MatBadgeModule,
    MatChipsModule,
    MatMenuModule,
    MatDialogModule
  ],
  templateUrl: './calendar.html',
  styleUrl: './calendar.scss'
})
export class Calendar {
  private videoService = inject(VideoService);
  private ideaService = inject(IdeaService);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);

  videos = this.videoService.getVideos();
  ideas = this.ideaService.getIdeas();
  
  currentDate = signal(new Date());
  selectedDate = signal<Date | null>(null);
  showAddForm = signal(false);
  viewType = signal<'month' | 'week' | 'day'>('month');
  events = signal<CalendarEvent[]>([]);

  eventForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    date: [new Date(), Validators.required],
    time: ['12:00', Validators.required],
    type: ['planning', Validators.required],
    priority: ['medium', Validators.required],
    tags: [''],
    estimatedViews: [null],
    linkedIdea: [''],
    linkedVideo: ['']
  });

  // Calendar computations
  currentMonth = computed(() => {
    const date = this.currentDate();
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      monthName: date.toLocaleDateString('fr-FR', { month: 'long' }),
      firstDay: new Date(date.getFullYear(), date.getMonth(), 1),
      lastDay: new Date(date.getFullYear(), date.getMonth() + 1, 0)
    };
  });

  calendarDays = computed(() => {
    const month = this.currentMonth();
    const firstDay = month.firstDay;
    const lastDay = month.lastDay;
    
    // Get first day of week (Monday = 0)
    const startDay = new Date(firstDay);
    const startDayOfWeek = (firstDay.getDay() + 6) % 7; // Convert Sunday=0 to Monday=0
    startDay.setDate(startDay.getDate() - startDayOfWeek);
    
    const days: Date[] = [];
    const current = new Date(startDay);
    
    // Generate 42 days (6 weeks)
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  });

  eventsForDate = computed(() => {
    const events = this.events();
    const dateMap = new Map<string, CalendarEvent[]>();
    
    events.forEach(event => {
      const dateKey = this.formatDateKey(event.date);
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, []);
      }
      dateMap.get(dateKey)!.push(event);
    });
    
    return dateMap;
  });

  upcomingEvents = computed(() => {
    const now = new Date();
    return this.events()
      .filter(event => event.date >= now)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 5);
  });

  todayEvents = computed(() => {
    const today = new Date();
    const todayKey = this.formatDateKey(today);
    return this.eventsForDate().get(todayKey) || [];
  });

  constructor() {
    this.loadEvents();
    this.initializeWithVideoData();
  }

  // Navigation methods
  previousMonth() {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear(), current.getMonth() - 1, 1));
  }

  nextMonth() {
    const current = this.currentDate();
    this.currentDate.set(new Date(current.getFullYear(), current.getMonth() + 1, 1));
  }

  goToToday() {
    this.currentDate.set(new Date());
  }

  selectDate(date: Date) {
    this.selectedDate.set(date);
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return this.isSameDay(date, today);
  }

  isCurrentMonth(date: Date): boolean {
    const current = this.currentMonth();
    return date.getMonth() === current.month && date.getFullYear() === current.year;
  }

  isSelected(date: Date): boolean {
    const selected = this.selectedDate();
    return selected ? this.isSameDay(date, selected) : false;
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }

  private formatDateKey(date: Date): string {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  }

  // Event management
  getEventsForDay(date: Date): CalendarEvent[] {
    const dateKey = this.formatDateKey(date);
    return this.eventsForDate().get(dateKey) || [];
  }

  toggleAddForm() {
    this.showAddForm.update(show => !show);
    if (!this.showAddForm()) {
      this.eventForm.reset({
        date: new Date(),
        time: '12:00',
        type: 'planning',
        priority: 'medium'
      });
    }
  }

  onSubmit() {
    if (this.eventForm.valid) {
      const formValue = this.eventForm.value;
      const eventDate = new Date(formValue.date!);
      const [hours, minutes] = formValue.time!.split(':');
      eventDate.setHours(parseInt(hours), parseInt(minutes));

      const tags = formValue.tags ? 
        formValue.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : 
        [];

      const newEvent: CalendarEvent = {
        id: this.generateId(),
        title: formValue.title!,
        description: formValue.description || undefined,
        date: eventDate,
        type: formValue.type as CalendarEvent['type'],
        status: 'scheduled',
        priority: formValue.priority as CalendarEvent['priority'],
        tags,
        estimatedViews: formValue.estimatedViews || undefined,
        ideaId: formValue.linkedIdea || undefined,
        videoId: formValue.linkedVideo || undefined
      };

      this.addEvent(newEvent);
      this.snackBar.open('Événement ajouté avec succès!', 'Fermer', {
        duration: 3000,
        panelClass: ['success-snackbar']
      });
      
      this.toggleAddForm();
    }
  }

  addEvent(event: CalendarEvent) {
    this.events.update(events => [...events, event]);
    this.saveEvents();
  }

  updateEvent(id: string, updates: Partial<CalendarEvent>) {
    this.events.update(events => 
      events.map(event => 
        event.id === id ? { ...event, ...updates } : event
      )
    );
    this.saveEvents();
  }

  deleteEvent(id: string) {
    this.events.update(events => events.filter(e => e.id !== id));
    this.saveEvents();
  }

  markAsPublished(event: CalendarEvent) {
    this.updateEvent(event.id, { status: 'published' });
    this.snackBar.open('Événement marqué comme publié!', 'Fermer', {
      duration: 2000
    });
  }

  // Data integration
  private initializeWithVideoData() {
    const videos = this.videos();
    const ideas = this.ideas();
    
    // Add published videos as events
    videos.forEach((video: Video) => {
      if (video.publishDate) {
        const event: CalendarEvent = {
          id: `video-${video.id}`,
          title: video.title,
          description: video.prompt,
          date: new Date(video.publishDate),
          type: 'video',
          status: 'published',
          priority: 'medium',
          tags: video.hashtags || [],
          videoId: video.id,
          estimatedViews: video.views
        };
        this.addEvent(event);
      }
    });

    // Add ideas as potential content
    ideas.filter((idea: Idea) => idea.status === 'creating').forEach((idea: Idea) => {
      const event: CalendarEvent = {
        id: `idea-${idea.id}`,
        title: `Créer: ${idea.title}`,
        description: idea.description,
        date: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000), // Random future date
        type: 'idea',
        status: 'draft',
        priority: idea.priority,
        tags: idea.tags,
        ideaId: idea.id,
        estimatedViews: idea.estimatedViews
      };
      this.addEvent(event);
    });
  }

  // Utility methods
  getEventTypeIcon(type: CalendarEvent['type']): string {
    const icons = {
      video: 'play_circle',
      idea: 'lightbulb',
      planning: 'event'
    };
    return icons[type];
  }

  getEventTypeColor(type: CalendarEvent['type']): string {
    const colors = {
      video: 'success',
      idea: 'accent',
      planning: 'primary'
    };
    return colors[type];
  }

  getPriorityColor(priority: CalendarEvent['priority']): string {
    const colors = {
      high: 'warn',
      medium: 'accent',
      low: 'primary'
    };
    return colors[priority];
  }

  formatEventTime(date: Date): string {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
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

  // Storage
  private loadEvents() {
    try {
      const stored = localStorage.getItem('tiktok_calendar_events');
      if (stored) {
        const events = JSON.parse(stored).map((event: any) => ({
          ...event,
          date: new Date(event.date)
        }));
        this.events.set(events);
      }
    } catch (error) {
      console.error('Error loading calendar events:', error);
    }
  }

  private saveEvents() {
    try {
      localStorage.setItem('tiktok_calendar_events', JSON.stringify(this.events()));
    } catch (error) {
      console.error('Error saving calendar events:', error);
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
