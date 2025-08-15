import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { PromptsLibrary } from './pages/prompts-library/prompts-library';
import { Calendar } from './pages/calendar/calendar';
import { IdeasTracker } from './pages/ideas-tracker/ideas-tracker';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard },
  { path: 'prompts', component: PromptsLibrary },
  { path: 'calendar', component: Calendar },
  { path: 'ideas', component: IdeasTracker }
];
