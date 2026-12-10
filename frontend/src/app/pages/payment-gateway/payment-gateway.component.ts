import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  DEFAULT_MEMBERSHIP_PLANS,
  MembershipPlanItem,
  mapApiPlanToItem
} from '../../models/membership-plan.model';
import { ApiService } from '../../services/api.service';
import { MatrimonyService } from '../../services/matrimony.service';

@Component({
  selector: 'app-payment-gateway',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './payment-gateway.component.html',
  styleUrls: ['./payment-gateway.component.css']
})
export class PaymentGatewayComponent implements OnInit {
  private readonly apiService = inject(ApiService);
  readonly matrimonyService = inject(MatrimonyService);

  plans: MembershipPlanItem[] = [...DEFAULT_MEMBERSHIP_PLANS];
  selectedPlanCode = 'CLASSIC_GOLD';
  customAmount: number | null = null;

  customerName = '';
  customerMobile = '';
  customerEmail = '';
  utrNumber = '';

  readonly isProcessing = signal<boolean>(false);
  readonly paymentSuccess = signal<any | null>(null);

  // Official QR Scanner & Helpline Details
  readonly upiName = 'Ranveer thakur';
  readonly upiId = 'thakurranveer344-1@okaxis';
  readonly supportPhone = '8318040281';

  ngOnInit(): void {
    this.prefillUser();
    this.loadDynamicPlans();
  }

  private prefillUser(): void {
    const stored = localStorage.getItem('user_data');
    if (!stored) return;
    try {
      const u = JSON.parse(stored);
      this.customerName = u.full_name || '';
      this.customerMobile = u.mobile || '';
      this.customerEmail = u.email || '';
    } catch {
      // ignore
    }
  }

  private loadDynamicPlans(): void {
    this.apiService.get<any[]>('membership/plans').subscribe({
      next: (res: any) => {
        if (res && res.data && res.data.length > 0) {
          this.plans = res.data.map(mapApiPlanToItem);
        }
      },
      error: () => {
        // Fallback plans already active
      }
    });
  }

  getSelectedPlan(): MembershipPlanItem {
    return (
      this.plans.find((p) => p.code === this.selectedPlanCode) ||
      this.plans[2] ||
      this.plans[0]
    );
  }

  getPayableAmount(): number {
    if (this.customAmount && this.customAmount > 0) {
      return Math.round(this.customAmount);
    }
    return this.getSelectedPlan().price_inr;
  }

  onPlanSelect(code: string): void {
    this.selectedPlanCode = code;
    this.customAmount = null;
  }

  copyUpiId(): void {
    if (navigator?.clipboard) {
      navigator.clipboard
        .writeText(this.upiId)
        .then(() => this.matrimonyService.showToast(`UPI ID copied: ${this.upiId}`, 'success'))
        .catch(() => this.matrimonyService.showToast(`UPI ID: ${this.upiId}`, 'info'));
    } else {
      this.matrimonyService.showToast(`UPI ID: ${this.upiId}`, 'info');
    }
  }

  getUpiDeepLink(): string {
    const amount = this.getPayableAmount();
    const note = encodeURIComponent(`Jeevansathi Marriage - ${this.getSelectedPlan().name}`);
    return `upi://pay?pa=${encodeURIComponent(this.upiId)}&pn=${encodeURIComponent(this.upiName)}&am=${amount}&cu=INR&tn=${note}`;
  }

  getWhatsAppAutoUrl(overrideUtr?: string): string {
    const plan = this.getSelectedPlan();
    const amount = this.getPayableAmount();
    const refId = overrideUtr || this.utrNumber.trim();
    const lines = [
      `Namaste Jeevansathi Marriage Team,`,
      `Maine UPI QR Gateway par payment kar diya hai:`,
      ``,
      `*Payment & Plan Details:*`,
      `- Purpose / Plan: ${this.customAmount && this.customAmount > 0 ? 'Custom Payment' : plan.name}`,
      `- Amount Paid (No GST): Rs. ${amount.toLocaleString('en-IN')}`,
      `- UPI ID: ${this.upiId}`,
      refId ? `- UPI UTR / Ref ID: ${refId}` : `- Mode: UPI QR Scanner`,
      ``,
      `*Candidate Details:*`,
      `- Name: ${this.customerName.trim() || 'Not Provided'}`,
      `- Mobile: ${this.customerMobile.trim() || 'Not Provided'}`,
      `- Email: ${this.customerEmail.trim() || 'Not Provided'}`,
      ``,
      `Kripya payment verify karke confirmation update karein.`
    ];
    return `https://wa.me/91${this.supportPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  submitPaymentAndWhatsApp(): void {
    if (!this.customerName.trim() || !this.customerMobile.trim()) {
      this.matrimonyService.showToast('Kripya Candidate Name aur Mobile Number bharein.', 'warning');
      return;
    }

    const utr = this.utrNumber.trim();
    if (!utr || utr.length < 6) {
      this.matrimonyService.showToast('Kripya payment ke baad 12-digit UPI UTR / Reference ID enter karein.', 'warning');
      return;
    }

    const plan = this.getSelectedPlan();
    const amount = this.getPayableAmount();
    this.isProcessing.set(true);

    // Automatically open WhatsApp with complete details
    window.open(this.getWhatsAppAutoUrl(utr), '_blank', 'noopener,noreferrer');

    this.apiService
      .post<any>('payment/create-order', {
        plan_id: plan.id,
        plan_code: plan.code,
        full_name: this.customerName.trim(),
        email: this.customerEmail.trim() || 'member@jeevansathimarriage.com',
        mobile: this.customerMobile.trim(),
        password: 'Pass@1234'
      })
      .subscribe({
        next: (orderRes: any) => {
          const orderId = orderRes?.data?.order_id || `order_${Date.now()}`;
          this.apiService
            .post<any>('payment/verify', {
              order_id: orderId,
              payment_id: utr,
              upi_ref: utr,
              payment_method: 'UPI_QR'
            })
            .subscribe({
              next: (res: any) => {
                this.isProcessing.set(false);
                this.paymentSuccess.set(
                  res?.data || {
                    plan_name: plan.name,
                    amount_paid: amount,
                    contacts_added: plan.contact_views,
                    invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
                    payment_id: utr
                  }
                );
              },
              error: () => {
                this.isProcessing.set(false);
                this.paymentSuccess.set({
                  plan_name: plan.name,
                  amount_paid: amount,
                  contacts_added: plan.contact_views,
                  invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
                  payment_id: utr
                });
              }
            });
        },
        error: () => {
          this.isProcessing.set(false);
          this.paymentSuccess.set({
            plan_name: plan.name,
            amount_paid: amount,
            contacts_added: plan.contact_views,
            invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
            payment_id: utr
          });
        }
      });
  }

  resetPayment(): void {
    this.paymentSuccess.set(null);
    this.utrNumber = '';
  }
}
