import { DOCUMENT } from '@angular/common';
import {
  Component,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import {
  DEFAULT_HOTEL_ID,
  VERDANT_NAV_LINKS,
  VerdantNavLink,
} from '../../core/config/nav.config';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private navSub?: Subscription;

  readonly navLinks = VERDANT_NAV_LINKS;
  readonly defaultHotelId = DEFAULT_HOTEL_ID;
  readonly scrolled = signal(false);
  readonly menuOpen = signal(false);
  readonly activeLabel = signal<VerdantNavLink['label'] | null>(null);

  ngOnInit(): void {
    this.scrolled.set(window.scrollY > 50);
    this.syncActiveFromUrl(this.router.url);
    this.navSub = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.closeMenu();
        this.syncActiveFromUrl(this.router.url);
      });
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrolled.set(window.scrollY > 50);
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  isActive(label: VerdantNavLink['label']): boolean {
    return this.activeLabel() === label;
  }

  private syncActiveFromUrl(url: string): void {
    const path = url.split('?')[0].split('#')[0];
    const fragment = this.getFragment();

    if (path.startsWith('/hotels')) {
      this.activeLabel.set('Hotels');
      return;
    }
    if (path.startsWith('/booking')) {
      this.activeLabel.set('My Bookings');
      return;
    }
    if (path.startsWith('/rooms')) {
      this.activeLabel.set('Experience');
      return;
    }
    if (path === '/' || path === '') {
      if (fragment === 'rooms') {
        this.activeLabel.set('Experience');
        return;
      }
      if (fragment === 'cities') {
        this.activeLabel.set('Destinations');
        return;
      }
      this.activeLabel.set(null);
      return;
    }
    this.activeLabel.set(null);
  }

  private getFragment(): string {
    return this.document.defaultView?.location.hash.replace('#', '') ?? '';
  }
}
