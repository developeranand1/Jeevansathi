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
    street: 'B164/2 Awas Vikas Colony',
    city: 'Moradabad / Delhi NCR',
    state: 'Uttar Pradesh - 244001',
    country: 'India',
    tollFree: '1800-848-2424',
    phone: '+91 98765 43210',
    whatsapp: '+91 98765 43210',
    email: 'helpline@jeevansathimarriage.com',
    hours: 'Monday to Sunday: 9:00 AM - 9:00 PM IST',
    mapQuery: 'Awas+Vikas+Colony+Moradabad+Uttar+Pradesh'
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

