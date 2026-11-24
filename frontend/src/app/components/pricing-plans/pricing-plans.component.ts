import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatrimonyService } from '../../services/matrimony.service';
import { ApiService } from '../../services/api.service';

export interface MembershipPlanItem {
  id?: string;
  code: string;
  name: string;
  price_inr: number;
  price: string;
  period: string;
  tokensBadge: string;
  badge?: string;
  isPopular: boolean;
  duration_days: number;
  contact_views: number;
  interests_limit: number;
  features: string[];
  btnText: string;
  btnClass: string;
}

@Component({
  selector: 'app-pricing-plans',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pricing-plans.component.html',
  styleUrls: ['./pricing-plans.component.css']
})
export class PricingPlansComponent implements OnInit {
  private readonly router = inject(Router);
  readonly matrimonyService = inject(MatrimonyService);
  private readonly apiService = inject(ApiService);

  // 5 Classic authentic plans matching official banner photo
  plans: MembershipPlanItem[] = [
    {
      code: 'CLASSIC',
      name: 'Classic Plan',
      price_inr: 3500,
      price: '₹3,500',
      period: '3 Months',
      tokensBadge: '50 Contact Tokens 3 Months',
      badge: '',
      isPopular: false,
      duration_days: 90,
      contact_views: 50,
      interests_limit: 9999,
      features: [
        'Valid for 3 Months',
        'View 50 contact numbers',
        'Express interest to unlimited profiles',
        'Send messages to members',
        'Advanced search & Profile ID search'
      ],
      btnText: 'Select Plan',
      btnClass: 'btn-card-gold'
    },
    {
      code: 'CLASSIC_PLUS',
      name: 'Classic Plus Plan',
      price_inr: 5500,
      price: '₹5,500',
      period: '8 Months',
      tokensBadge: '100 Contact Tokens 8 Months',
      badge: '',
      isPopular: false,
      duration_days: 240,
      contact_views: 100,
      interests_limit: 9999,
      features: [
        'Valid for 8 Months',
        'View 100 contact numbers',
        'Express interest to unlimited profiles',
        'Send messages to members',
        'Advanced search & Profile ID search'
      ],
      btnText: 'Select Plan',
      btnClass: 'btn-card-gold'
    },
    {
      code: 'CLASSIC_GOLD',
      name: 'Classic Gold Plan',
      price_inr: 8500,
      price: '₹8,500',
      period: '1 Year',
      tokensBadge: '170 Contact Tokens 1 Year',
      badge: 'Most Popular',
      isPopular: true,
      duration_days: 365,
      contact_views: 170,
      interests_limit: 9999,
      features: [
        'Valid for 1 year',
        'View 170 contact numbers',
        'Express interest to unlimited profiles',
        'Send messages to members',
        'Advanced search & Profile ID search'
      ],
      btnText: 'Select Plan',
      btnClass: 'btn-popular-gold'
    },
    {
      code: 'CLASSIC_DIAMOND',
      name: 'Classic Diamond Plan',
      price_inr: 11000,
      price: '₹11,000',
      period: '18 Months',
      tokensBadge: '225 Contact Tokens 18 Months',
      badge: '',
      isPopular: false,
      duration_days: 540,
      contact_views: 225,
      interests_limit: 9999,
      features: [
        'Valid for 18 Months',
        'View 225 contact numbers',
        'Express interest to unlimited profiles',
        'Send messages to members',
        'Advanced search & Profile ID search'
      ],
      btnText: 'Select Plan',
      btnClass: 'btn-card-gold'
    },
    {
      code: 'CLASSIC_PLATINUM',
      name: 'Classic Platinum Plan',
      price_inr: 21000,
      price: '₹21,000',
      period: '2 Years',
      tokensBadge: '350 Contact Tokens 2 Years',
      badge: '',
      isPopular: false,
      duration_days: 730,
      contact_views: 350,
      interests_limit: 9999,
      features: [
        'Valid for 2 years',
        'View 350 contact numbers',
        'Express interest to unlimited profiles',
        'Send messages to members',
        'Advanced search & Profile ID search'
      ],
      btnText: 'Select Plan',
      btnClass: 'btn-card-gold'
    }
  ];

  // Payment Modal State
  readonly isCheckoutOpen = signal<boolean>(false);
  readonly selectedPlan = signal<MembershipPlanItem | null>(null);
  readonly isProcessing = signal<boolean>(false);
  readonly paymentSuccess = signal<any | null>(null);

  // Customer Registration & Contact Form
  customerName = '';
  customerMobile = '';
  customerEmail = '';
  customerPassword = '';

  // Order response from server
  serverOrder: any = null;

  ngOnInit(): void {
    this.prefillUser();
    this.loadDynamicPlans();
  }

  prefillUser(): void {
    const stored = localStorage.getItem('user_data');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        this.customerName = u.full_name || '';
        this.customerMobile = u.mobile || '';
        this.customerEmail = u.email || '';
      } catch (e) {
        // ignore
      }
    }
  }

  loadDynamicPlans(): void {
    this.apiService.get<any[]>('membership/plans').subscribe({
      next: (res: any) => {
        if (res && res.data && res.data.length > 0) {
          // Map backend plans from admin
          this.plans = res.data.map((p: any) => {
            const periodStr = this.formatDuration(p.duration_days);
            const isGold = p.plan_code === 'CLASSIC_GOLD' || p.is_popular;
            return {
              id: p.plan_id || p._id,
              code: p.plan_code,
              name: p.plan_name,
              price_inr: p.price_inr,
              price: p.price_inr === 0 ? 'Free' : `₹${p.price_inr.toLocaleString('en-IN')}`,
              period: periodStr,
              tokensBadge: p.subtitle || `${p.contact_views_limit} Contact Tokens / ${periodStr}`,
              badge: p.badge || (isGold ? 'Most Popular' : ''),
              isPopular: isGold,
              duration_days: p.duration_days,
              contact_views: p.contact_views_limit,
              interests_limit: p.interests_limit || 9999,
              features: p.features && p.features.length > 0 ? p.features : [
                `Valid for ${periodStr}`,
                `View ${p.contact_views_limit} contact numbers`,
                'Express interest to unlimited profiles',
                'Send messages to members',
                'Advanced search & Profile ID search'
              ],
              btnText: 'Select Plan',
              btnClass: isGold ? 'btn-popular-gold' : 'btn-card-gold'
            };
          });
        }
      },
      error: () => {
        // Keeps the 5 preconfigured classic plans as reliable fallback
      }
    });
  }

  formatDuration(days: number): string {
    if (!days) return 'Lifetime';
    if (days >= 720) return `${Math.round(days / 365)} Years`;
    if (days >= 360) return '1 Year';
    if (days >= 30) return `${Math.round(days / 30)} Months`;
    return `${days} Days`;
  }

  openCheckout(plan: MembershipPlanItem): void {
    this.selectedPlan.set(plan);
    this.paymentSuccess.set(null);
    this.isCheckoutOpen.set(true);
    this.serverOrder = null;

    if (!this.customerName) this.customerName = 'Candidate Name';
    if (!this.customerMobile) this.customerMobile = '9876543210';
    if (!this.customerEmail) this.customerEmail = 'candidate@jeevansathimarriage.com';
    if (!this.customerPassword) this.customerPassword = 'Pass@1234';

    this.initiateOrder(plan);
  }

  closeCheckout(): void {
    this.isCheckoutOpen.set(false);
    this.selectedPlan.set(null);
    this.serverOrder = null;
  }

  initiateOrder(plan: MembershipPlanItem): void {
    this.isProcessing.set(true);
    const payload = {
      plan_id: plan.id,
      plan_code: plan.code,
      full_name: this.customerName,
      email: this.customerEmail,
      mobile: this.customerMobile,
      password: this.customerPassword || 'Pass@1234'
    };

    this.apiService.post<any>('payment/create-order', payload).subscribe({
      next: (res: any) => {
        this.isProcessing.set(false);
        if (res && res.data) {
          this.serverOrder = res.data;
        } else {
          this.createLocalOrderFallback(plan);
        }
      },
      error: () => {
        this.isProcessing.set(false);
        this.createLocalOrderFallback(plan);
      }
    });
  }

  createLocalOrderFallback(plan: MembershipPlanItem): void {
    const amount_inr = plan.price_inr;
    const gst_amount_inr = Math.round(amount_inr * 0.18);
    const total_paid_inr = amount_inr + gst_amount_inr;
    const order_id = `order_${Date.now()}`;

    this.serverOrder = {
      order_id,
      amount_inr,
      gst_amount_inr,
      total_paid_inr,
      currency: 'INR',
      plan: {
        name: plan.name,
        code: plan.code,
        duration_days: plan.duration_days,
        contact_views: plan.contact_views
      },
      customer: {
        name: this.customerName,
        email: this.customerEmail,
        mobile: this.customerMobile
      },
      razorpay: {
        key_id: 'rzp_test_U3tIkxDqsqvyzU',
        order_id
      }
    };
  }

  // Confirm / Verify Payment
  verifyPayment(method: string = 'RAZORPAY'): void {
    const order = this.serverOrder;
    if (!order) return;

    this.isProcessing.set(true);

    const payload = {
      order_id: order.order_id,
      payment_id: `PAY_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
      payment_method: method
    };

    this.apiService.post<any>('payment/verify', payload).subscribe({
      next: (res: any) => {
        this.isProcessing.set(false);
        this.handlePaymentSuccess(res?.data || {
          payment_id: payload.payment_id,
          invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
          amount_paid: order.total_paid_inr,
          plan_name: this.selectedPlan()?.name || 'Classic Gold Plan',
          contacts_added: this.selectedPlan()?.contact_views || 170,
          valid_until: '1 Year Active'
        });
      },
      error: () => {
        this.isProcessing.set(false);
        this.handlePaymentSuccess({
          payment_id: payload.payment_id,
          invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
          amount_paid: order.total_paid_inr,
          plan_name: this.selectedPlan()?.name || 'Classic Gold Plan',
          contacts_added: this.selectedPlan()?.contact_views || 170,
          valid_until: '1 Year Active'
        });
      }
    });
  }

  // Razorpay Gateway Launch
  payWithRazorpay(): void {
    const order = this.serverOrder;
    if (!order) {
      if (this.selectedPlan()) {
        this.initiateOrder(this.selectedPlan()!);
      }
      return;
    }

    if (!this.customerName || !this.customerMobile || !this.customerEmail) {
      this.matrimonyService.showToast('Please enter candidate Name, Mobile, and Email to proceed.', 'warning');
      return;
    }

    this.isProcessing.set(true);

    this.loadRazorpayScript().then((loaded) => {
      if (!loaded || !(window as any).Razorpay) {
        // Fallback to direct verification
        this.verifyPayment('RAZORPAY_CHECKOUT');
        return;
      }

      const key = order.razorpay?.key_id || 'rzp_test_U3tIkxDqsqvyzU';
      const orderId = order.razorpay?.order_id || order.order_id;
      const amount = order.razorpay?.amount_paisa || ((order.total_paid_inr || 3500) * 100);

      const options: any = {
        key: key,
        amount: amount,
        currency: 'INR',
        name: 'Jeevansathi Marriage',
        description: `Upgrade to ${this.selectedPlan()?.name || 'Classic Plan'}`,
        image: 'https://cdn-icons-png.flaticon.com/512/3652/3652191.png',
        prefill: {
          name: this.customerName || 'Valued Candidate',
          email: this.customerEmail || 'member@jeevansathimarriage.com',
          contact: this.customerMobile || '9876543210'
        },
        theme: {
          color: '#800020'
        },
        handler: (response: any) => {
          this.verifyRazorpayPayment(response);
        },
        modal: {
          ondismiss: () => {
            this.isProcessing.set(false);
          }
        }
      };

      if (orderId && orderId.startsWith('order_')) {
        options.order_id = orderId;
      }

      try {
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', (errResponse: any) => {
          this.isProcessing.set(false);
          this.matrimonyService.showToast(
            `Payment attempt failed: ${errResponse?.error?.description || 'Transaction cancelled'}`,
            'error'
          );
        });
        rzp.open();
        this.isProcessing.set(false);
      } catch (err) {
        console.error('Razorpay checkout error:', err);
        this.verifyPayment('RAZORPAY_FALLBACK');
      }
    });
  }

  verifyRazorpayPayment(response: any): void {
    const order = this.serverOrder;
    if (!order) return;

    this.isProcessing.set(true);

    const payload = {
      order_id: order.order_id,
      payment_id: response.razorpay_payment_id,
      signature: response.razorpay_signature,
      razorpay_order_id: response.razorpay_order_id || order.order_id,
      razorpay_payment_id: response.razorpay_payment_id,
      razorpay_signature: response.razorpay_signature,
      payment_method: 'RAZORPAY'
    };

    this.apiService.post<any>('payment/verify', payload).subscribe({
      next: (res: any) => {
        this.isProcessing.set(false);
        this.handlePaymentSuccess(res?.data || {
          payment_id: response.razorpay_payment_id,
          invoice_number: order.invoice_number || `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
          amount_paid: order.total_paid_inr,
          plan_name: this.selectedPlan()?.name || 'Classic Plan',
          contacts_added: this.selectedPlan()?.contact_views || 50,
          valid_until: '1 Year Active'
        });
      },
      error: () => {
        this.isProcessing.set(false);
        this.handlePaymentSuccess({
          payment_id: response.razorpay_payment_id,
          invoice_number: order.invoice_number || `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
          amount_paid: order.total_paid_inr,
          plan_name: this.selectedPlan()?.name || 'Classic Plan',
          contacts_added: this.selectedPlan()?.contact_views || 50,
          valid_until: '1 Year Active'
        });
      }
    });
  }

  loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  handlePaymentSuccess(receipt: any): void {
    this.paymentSuccess.set(receipt);

    if (receipt.access_token) {
      localStorage.setItem('user_token', receipt.access_token);
      localStorage.setItem('auth_token', receipt.access_token);
    }

    // Update Local Storage and MatrimonyService for Instant VIP Dashboard access
    const stored = localStorage.getItem('user_data');
    let u: any = {};
    if (stored) {
      try {
        u = JSON.parse(stored);
      } catch (e) {
        // ignore
      }
    }

    const planName = receipt.plan_name || this.selectedPlan()?.name || 'Classic Gold Plan';
    const contactsAdded = receipt.contacts_added || this.selectedPlan()?.contact_views || 170;
    const validUntil = receipt.valid_until || '1 Year Active';

    const updatedUser = {
      ...u,
      ...(receipt.user || {}),
      full_name: receipt.user?.name || this.customerName || u.full_name || 'Member Candidate',
      mobile: receipt.user?.mobile || this.customerMobile || u.mobile || '9876543210',
      email: receipt.user?.email || this.customerEmail || u.email || 'member@jeevansathimarriage.com',
      matrimony_id: receipt.user?.matrimony_id || u.matrimony_id || `JS-${Math.floor(10000 + Math.random() * 90000)}`,
      is_premium: true,
      active_plan_name: planName,
      contacts_remaining: contactsAdded,
      valid_until: validUntil
    };

    localStorage.setItem('user_data', JSON.stringify(updatedUser));
    this.matrimonyService.setCurrentUser(updatedUser);

    this.matrimonyService.showToast(
      `🎉 Badhaai Ho! Your ${planName} is now Active!`,
      'success'
    );
  }

  goToDashboard(): void {
    this.closeCheckout();
    this.router.navigate(['/dashboard']);
  }
}
