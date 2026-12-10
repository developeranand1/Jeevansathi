import { Component, HostListener, OnDestroy, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatrimonyService } from '../../services/matrimony.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnDestroy {
  private readonly router = inject(Router);
  readonly matrimonyService = inject(MatrimonyService);

  readonly openShortlistDrawer = output<void>();
  readonly isSideDrawerOpen = signal<boolean>(false);

  toggleSideDrawer(): void {
    const nextState = !this.isSideDrawerOpen();
    this.isSideDrawerOpen.set(nextState);
    this.syncBodyScroll(nextState);
  }

  openSideDrawer(): void {
    this.isSideDrawerOpen.set(true);
    this.syncBodyScroll(true);
  }

  closeMobileMenu(): void {
    this.isSideDrawerOpen.set(false);
    this.syncBodyScroll(false);
  }

  scrollToSection(id: string): void {
    this.closeMobileMenu();
    if (this.router.url !== '/' && !this.router.url.startsWith('/#')) {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => this.scrollElement(id), 150);
      });
    } else {
      this.scrollElement(id);
    }
  }

  logout(): void {
    this.closeMobileMenu();
    this.matrimonyService.logout();
    this.router.navigate(['/login']);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isSideDrawerOpen()) {
      this.closeMobileMenu();
    }
  }

  ngOnDestroy(): void {
    this.syncBodyScroll(false);
  }

  private syncBodyScroll(locked: boolean): void {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = locked ? 'hidden' : '';
    }
  }

  private scrollElement(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
