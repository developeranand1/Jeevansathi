import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatrimonyService } from '../../services/matrimony.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  private readonly matrimonyService = inject(MatrimonyService);

  // Form Model
  name = '';
  email = '';
  mobile = '';
  subject = 'Profile Assistance & Verification';
  message = '';
  isSubmitting = signal<boolean>(false);
  isSubmitted = signal<boolean>(false);

  // Office Details
  readonly officeAddress = {
    title: 'Jeevansathi Marriage Official Head Office',
    street: 'R94Q+867, G3/58, Rail Vihar Colony Phase 1',
    city: 'Chargawa, Gorakhpur',
    state: 'Uttar Pradesh',
    country: 'India',
    tollFree: '+91 8318040281',
    phone: '+91 8318040281',
    whatsapp: '+91 8318040281',
    email: 'helpline@jeevansathimarriage.com',
    hours: 'Monday to Sunday: 9:00 AM - 9:00 PM IST',
    mapQuery: 'R94Q+867,+G3/58,+Rail+Vihar+Colony+Phase+1,+Chargawa,+Gorakhpur,+Uttar+Pradesh'
  };

  onSubmit(): void {
    if (!this.name.trim() || !this.mobile.trim() || !this.message.trim()) {
      this.matrimonyService.showToast('Please enter your Name, Mobile number, and Message.', 'warning');
      return;
    }

    this.isSubmitting.set(true);

    // Simulate sending inquiry
    setTimeout(() => {
      this.isSubmitting.set(false);
      this.isSubmitted.set(true);
      this.matrimonyService.showToast('🙏 Dhanyawad! Your message has been received. Our team will contact you shortly.', 'success');
      this.name = '';
      this.email = '';
      this.mobile = '';
      this.message = '';
    }, 800);
  }

  resetForm(): void {
    this.isSubmitted.set(false);
  }
}

