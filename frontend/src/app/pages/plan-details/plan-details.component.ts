import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  DEFAULT_MEMBERSHIP_PLANS,
  MembershipPlanItem,
  mapApiPlanToItem
} from '../../models/membership-plan.model';
import { ApiService } from '../../services/api.service';
import { MatrimonyService } from '../../services/matrimony.service';

@Component({
  selector: 'app-plan-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './plan-details.component.html',
  styleUrls: ['./plan-details.component.css']
})
export class PlanDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);
  readonly matrimonyService = inject(MatrimonyService);

  allPlans: MembershipPlanItem[] = [...DEFAULT_MEMBERSHIP_PLANS];
  readonly selectedPlan = signal<MembershipPlanItem>(DEFAULT_MEMBERSHIP_PLANS[2]);
  readonly isProcessing = signal<boolean>(false);
  readonly paymentSuccess = signal<any | null>(null);

  // Customer Details & UPI Ref Form
  customerName = '';
  customerMobile = '';
  customerEmail = '';
  customerPassword = '';
  utrNumber = '';

  // Official UPI Scanner Details
  readonly upiName = 'Ranveer thakur';
  readonly upiId = 'thakurranveer344-1@okaxis';
  readonly supportPhone = '8318040281';

  serverOrder: any = null;

  ngOnInit(): void {
    this.prefillUser();

    const navStatePlan = history.state?.plan as MembershipPlanItem | undefined;
    if (navStatePlan && navStatePlan.code) {
      this.selectedPlan.set(navStatePlan);
    }

    this.route.paramMap.subscribe((params) => {
      const codeParam = params.get('code');
      this.applySelectedCode(codeParam);
    });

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
      // ignore invalid storage
    }
  }

  private loadDynamicPlans(): void {
    this.apiService.get<any[]>('membership/plans').subscribe({
      next: (res: any) => {
        if (res && res.data && res.data.length > 0) {
          this.allPlans = res.data.map(mapApiPlanToItem);
          const currentCode = this.route.snapshot.paramMap.get('code') || this.selectedPlan().code;
          this.applySelectedCode(currentCode);
        }
      },
      error: () => {
        // Fallback plans already loaded
      }
    });
  }

  private applySelectedCode(codeParam: string | null): void {
    const targetCode = (codeParam || 'CLASSIC_GOLD').toUpperCase();
    const match =
      this.allPlans.find((p) => p.code.toUpperCase() === targetCode) ||
      this.allPlans.find((p) => p.code === 'CLASSIC_GOLD') ||
      this.allPlans[0];
    if (match) {
      this.selectedPlan.set(match);
      this.paymentSuccess.set(null);
      this.serverOrder = null;
    }
  }

  selectPlanTab(plan: MembershipPlanItem): void {
    this.router.navigate(['/plan-details', plan.code], { state: { plan } });
  }

  getPlanAmount(): number {
    return this.selectedPlan()?.price_inr || 0;
  }

  getUpiDeepLink(): string {
    const plan = this.selectedPlan();
    const amount = this.getPlanAmount();
    const note = encodeURIComponent(`Jeevansathi Marriage - ${plan.name}`);
    return `upi://pay?pa=${encodeURIComponent(this.upiId)}&pn=${encodeURIComponent(this.upiName)}&am=${amount}&cu=INR&tn=${note}`;
  }

  getWhatsAppAutoUrl(overridePaymentId?: string): string {
    const plan = this.selectedPlan();
    const amount = this.getPlanAmount();
    const refId = overridePaymentId || this.utrNumber.trim();
    const lines = [
      `Namaste Jeevansathi Marriage Team,`,
      `Main apna Membership Plan activate karna chahta/chahti hoon:`,
      ``,
      `*Plan Details:*`,
      `- Plan: ${plan.name}`,
      `- Amount: Rs. ${amount.toLocaleString('en-IN')}`,
      `- Validity: ${plan.period}`,
      `- Contacts: ${plan.contact_views} Verified Numbers`,
      ``,
      `*Candidate Details:*`,
      `- Name: ${this.customerName.trim() || 'Not Provided'}`,
      `- Mobile: ${this.customerMobile.trim() || 'Not Provided'}`,
      `- Email: ${this.customerEmail.trim() || 'Not Provided'}`,
      refId ? `- UPI UTR / Ref ID: ${refId}` : `- Payment Mode: UPI QR Scan (${this.upiId})`,
      ``,
      `Kripya payment verify karke mera plan activate karein.`
    ];
    return `https://wa.me/91${this.supportPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  copyUpiId(): void {
    if (navigator?.clipboard) {
      navigator.clipboard
        .writeText(this.upiId)
        .then(() => {
          this.matrimonyService.showToast(`UPI ID copied: ${this.upiId}`, 'success');
        })
        .catch(() => {
          this.matrimonyService.showToast(`UPI ID: ${this.upiId}`, 'info');
        });
    } else {
      this.matrimonyService.showToast(`UPI ID: ${this.upiId}`, 'info');
    }
  }

  confirmAndAutoSendWhatsApp(): void {
    if (!this.customerName.trim() || !this.customerMobile.trim() || !this.customerEmail.trim()) {
      this.matrimonyService.showToast('Kripya Candidate Name, Mobile aur Email bharein.', 'warning');
      return;
    }

    const cleanedUtr = this.utrNumber.trim();
    if (!cleanedUtr || cleanedUtr.length < 6) {
      this.matrimonyService.showToast('Kripya UPI payment karne ke baad Transaction / UTR ID enter karein.', 'warning');
      return;
    }

    const plan = this.selectedPlan();
    const totalPaid = this.getPlanAmount();
    this.isProcessing.set(true);

    // Open WhatsApp automatically with all plan, candidate & UTR details
    const whatsappUrl = this.getWhatsAppAutoUrl(cleanedUtr);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    const createPayload = {
      plan_id: plan.id,
      plan_code: plan.code,
      full_name: this.customerName.trim(),
      email: this.customerEmail.trim(),
      mobile: this.customerMobile.trim(),
      password: this.customerPassword || 'Pass@1234'
    };

    this.apiService.post<any>('payment/create-order', createPayload).subscribe({
      next: (orderRes: any) => {
        const orderId = orderRes?.data?.order_id || `order_${Date.now()}`;
        this.verifyOnServer(orderId, cleanedUtr, totalPaid);
      },
      error: () => {
        this.isProcessing.set(false);
        this.handlePaymentSuccess({
          payment_id: cleanedUtr,
          invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
          amount_paid: totalPaid,
          plan_name: plan.name,
          contacts_added: plan.contact_views,
          valid_until: `${plan.period} Active`
        });
      }
    });
  }

  sendDetailsToWhatsAppOnly(): void {
    if (!this.customerName.trim() || !this.customerMobile.trim()) {
      this.matrimonyService.showToast('Kripya kam se kam Name aur Mobile Number bharein.', 'warning');
      return;
    }
    window.open(this.getWhatsAppAutoUrl(), '_blank', 'noopener,noreferrer');
  }

  private verifyOnServer(orderId: string, utrRef: string, totalPaid: number): void {
    const plan = this.selectedPlan();
    this.apiService
      .post<any>('payment/verify', {
        order_id: orderId,
        payment_id: utrRef,
        upi_ref: utrRef,
        payment_method: 'UPI_QR'
      })
      .subscribe({
        next: (res: any) => {
          this.isProcessing.set(false);
          this.handlePaymentSuccess(
            res?.data || {
              payment_id: utrRef,
              invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
              amount_paid: totalPaid,
              plan_name: plan.name,
              contacts_added: plan.contact_views,
              valid_until: `${plan.period} Active`
            }
          );
        },
        error: () => {
          this.isProcessing.set(false);
          this.handlePaymentSuccess({
            payment_id: utrRef,
            invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
            amount_paid: totalPaid,
            plan_name: plan.name,
            contacts_added: plan.contact_views,
            valid_until: `${plan.period} Active`
          });
        }
      });
  }

  private handlePaymentSuccess(receipt: any): void {
    this.paymentSuccess.set(receipt);

    if (receipt.access_token) {
      localStorage.setItem('user_token', receipt.access_token);
      localStorage.setItem('auth_token', receipt.access_token);
    }

    const stored = localStorage.getItem('user_data');
    let u: any = {};
    if (stored) {
      try {
        u = JSON.parse(stored);
      } catch {
        // ignore
      }
    }

    const plan = this.selectedPlan();
    const updatedUser = {
      ...u,
      ...(receipt.user || {}),
      full_name: receipt.user?.name || this.customerName || u.full_name || 'Member Candidate',
      mobile: receipt.user?.mobile || this.customerMobile || u.mobile || '8318040281',
      email: receipt.user?.email || this.customerEmail || u.email || 'member@jeevansathimarriage.com',
      matrimony_id: receipt.user?.matrimony_id || u.matrimony_id || `JS-${Math.floor(10000 + Math.random() * 90000)}`,
      is_premium: true,
      active_plan_name: receipt.plan_name || plan.name,
      contacts_remaining: receipt.contacts_added || plan.contact_views,
      valid_until: receipt.valid_until || `${plan.period} Active`
    };

    localStorage.setItem('user_data', JSON.stringify(updatedUser));
    this.matrimonyService.setCurrentUser(updatedUser);
    this.matrimonyService.showToast(
      `🎉 Badhaai Ho! ${updatedUser.active_plan_name} details submitted & WhatsApp opened!`,
      'success'
    );
  }
}
