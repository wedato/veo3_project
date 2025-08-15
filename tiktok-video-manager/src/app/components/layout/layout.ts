import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatListModule
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.scss'
})
export class Layout {
  sidenavOpen = signal(true);
  isDarkTheme = signal(true);

  toggleSidenav() {
    this.sidenavOpen.update(open => !open);
  }

  toggleTheme() {
    this.isDarkTheme.update(dark => !dark);
    document.body.classList.toggle('light-theme', !this.isDarkTheme());
  }

  menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/prompts', label: 'Prompts Library', icon: 'lightbulb' },
    { path: '/calendar', label: 'Calendar', icon: 'calendar_today' },
    { path: '/ideas', label: 'Ideas Tracker', icon: 'psychology' }
  ];
}
