import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MatrimonyService } from './services/matrimony.service';
import { ApiService } from './services/api.service';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { ProfileDetailModalComponent } from './components/profile-detail-modal/profile-detail-modal.component';
import { ShortlistDrawerComponent } from './components/shortlist-drawer/shortlist-drawer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    ProfileDetailModalComponent,
    ShortlistDrawerComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Jeevansathi Marriage');
  private readonly router = inject(Router);
  readonly matrimonyService = inject(MatrimonyService);
  readonly apiService = inject(ApiService);

  readonly showShortlistDrawer = signal<boolean>(false);
  readonly showScrollTop = signal<boolean>(false);

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        if (!event.urlAfterRedirects.includes('#')) {
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
      });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const scrollY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    this.showScrollTop.set(scrollY > 300);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.scrollTo({ top: 0, behavior: 'smooth' });
  }

  dismissToast(id: number): void {
    this.matrimonyService.removeToast(id);
  }
}
