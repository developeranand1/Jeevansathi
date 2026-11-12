import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about-us.component.html',
  styleUrls: ['./about-us.component.css']
})
export class AboutUsComponent {
  readonly stats = [
    { count: '5,00,000+', label: 'Verified Profiles', icon: 'bi-patch-check-fill' },
    { count: '50,000+', label: 'Auspicious Weddings', icon: 'bi-heart-fill' },
    { count: '36-Guna', label: 'Vedic Kundli Milan', icon: 'bi-stars' },
    { count: '100%', label: 'Family Safety First', icon: 'bi-shield-check' }
  ];

  readonly values = [
    {
      title: 'Family-First Matchmaking',
      desc: 'We honor Indian cultural traditions where a marriage is not just the union of two souls, but the union of two respected families.',
      icon: 'bi-people-fill'
    },
    {
      title: 'Strict Manual Verification',
      desc: 'Every candidate undergoes mobile verification and Government ID screening to eliminate fake and non-serious profiles.',
      icon: 'bi-shield-lock-fill'
    },
    {
      title: '100% Privacy Controls',
      desc: 'You decide who can view your photo and contact number. Full privacy protection with confidential contact token access.',
      icon: 'bi-eye-slash-fill'
    },
    {
      title: 'Vedic Kundli Compatibility',
      desc: 'Detailed 36-Guna Ashtakoot Milan, Manglik Dosha check, and Nadi-Bhakoot analysis powered by certified matrimonial astrologers.',
      icon: 'bi-compass-fill'
    }
  ];
}

