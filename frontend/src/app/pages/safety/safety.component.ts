import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-safety',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './safety.component.html',
  styleUrls: ['./safety.component.css']
})
export class SafetyComponent {
  readonly tips = [
    {
      title: 'Never Transfer Money or Share OTPs',
      desc: 'Fraudsters often create false emergencies (e.g. airport customs, hospital emergency, investment opportunity). Never send money, cryptocurrency, or gift cards to any person met online.',
      icon: 'bi-cash-coin',
      badge: 'Golden Rule'
    },
    {
      title: 'Always Involve Parents & Elders',
      desc: 'Indian marriages are family unions. Ensure that parents or respected family elders are involved in conversations early, especially before exchanging home addresses.',
      icon: 'bi-people-fill',
      badge: 'Family Safety'
    },
    {
      title: 'Meet in Public Places First',
      desc: 'When meeting a prospect for the first time, choose well-lit, busy public places such as cafes, restaurants, or community centers. Never meet in secluded or private hotel rooms.',
      icon: 'bi-geo-alt-fill',
      badge: 'Meeting Guide'
    },
    {
      title: 'Verify Employment & Background Independently',
      desc: 'Independently verify workplace credentials, college degrees, and residential neighborhood references. Do not rely solely on verbal or unverified claims.',
      icon: 'bi-patch-check-fill',
      badge: 'Due Diligence'
    },
    {
      title: 'Protect Sensitive Documents & Photos',
      desc: 'Do not share sensitive identity documents (like original passport, banking passbooks) or compromise your personal privacy over chat.',
      icon: 'bi-file-earmark-lock-fill',
      badge: 'Data Protection'
    },
    {
      title: 'Report Any Inappropriate Behavior',
      desc: 'If anyone pressurizes you for money, speaks abusively, or acts suspicious, block the user and report them to our Grievance team immediately.',
      icon: 'bi-flag-fill',
      badge: 'Quick Action'
    }
  ];
}

