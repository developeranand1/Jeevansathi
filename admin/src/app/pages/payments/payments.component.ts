import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../services/admin-api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-payments-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid p-0 animate-fade-in">

      <!-- Header & Actions -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 gap-2">
        <div>
          <h5 class="font-serif fw-bold text-maroon mb-0">Payment Transactions &amp; Memberships</h5>
          <small class="text-muted">Real-time Razorpay payment records, candidate activations &amp; invoices</small>
        </div>
        <div class="d-flex gap-2">
          <button (click)="loadPayments()" class="btn btn-sm btn-outline-secondary py-1 px-3 font-size-xs shadow-sm">
            <i class="bi bi-arrow-clockwise me-1"></i> Refresh
          </button>
        </div>
      </div>

      <!-- Financial Metrics Strip -->
      <div class="row g-2 mb-3">
        <div class="col-md-4 col-sm-6">
          <div class="card border-0 shadow-sm rounded-3 p-3 bg-white border-start border-success border-4">
            <span class="text-muted font-size-xs text-uppercase fw-semibold">Total Paid Revenue</span>
            <h4 class="fw-bold mb-0 text-success mt-1">₹{{ (meta()?.total_revenue_inr || totalRevenue()) | number:'1.0-2' }}</h4>
            <div class="text-muted font-size-xs mt-1">Processed through Razorpay</div>
          </div>
        </div>

        <div class="col-md-4 col-sm-6">
          <div class="card border-0 shadow-sm rounded-3 p-3 bg-white border-start border-maroon border-4">
            <span class="text-muted font-size-xs text-uppercase fw-semibold">Total Paid Transactions</span>
            <h4 class="fw-bold mb-0 text-maroon mt-1">{{ meta()?.paid_count || paidCount() }} Orders</h4>
            <div class="text-muted font-size-xs mt-1">Successful VIP membership upgrades</div>
          </div>
        </div>

        <div class="col-md-4 col-sm-6">
          <div class="card border-0 shadow-sm rounded-3 p-3 bg-white border-start border-gold border-4">
            <span class="text-muted font-size-xs text-uppercase fw-semibold">Average Transaction Value</span>
            <h4 class="fw-bold mb-0 text-dark mt-1">₹{{ avgOrderValue() | number:'1.0-0' }}</h4>
            <div class="text-muted font-size-xs mt-1">Including 18% GST calculation</div>
          </div>
        </div>
      </div>

      <!-- Filters & Search Bar -->
      <div class="card border-0 shadow-sm rounded-3 p-3 bg-white mb-3">
        <div class="row g-2 align-items-center">
          
          <div class="col-md-5">
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-light text-muted border-end-0">
                <i class="bi bi-search"></i>
              </span>
              <input
                type="text"
                class="form-control border-start-0 ps-0"
                placeholder="Search by Candidate Name, Mobile, Invoice or Payment ID..."
                [(ngModel)]="searchQuery"
                (keyup.enter)="loadPayments()"
              />
              <button class="btn btn-outline-secondary" type="button" (click)="loadPayments()">Search</button>
            </div>
          </div>

          <div class="col-md-7 d-flex justify-content-md-end gap-2 flex-wrap">
            <div class="btn-group btn-group-sm" role="group">
              <button
                type="button"
                class="btn py-1 px-3"
                [class.btn-maroon]="selectedStatus() === 'ALL'"
                [class.btn-outline-secondary]="selectedStatus() !== 'ALL'"
                (click)="setStatus('ALL')"
              >
                All ({{ meta()?.total || payments().length }})
              </button>
              <button
                type="button"
                class="btn py-1 px-3"
                [class.btn-success]="selectedStatus() === 'PAID'"
                [class.btn-outline-secondary]="selectedStatus() !== 'PAID'"
                (click)="setStatus('PAID')"
              >
                Paid ({{ paidCount() }})
              </button>
              <button
                type="button"
                class="btn py-1 px-3"
                [class.btn-warning]="selectedStatus() === 'CREATED'"
                [class.btn-outline-secondary]="selectedStatus() !== 'CREATED'"
                (click)="setStatus('CREATED')"
              >
                Pending ({{ createdCount() }})
              </button>
            </div>
          </div>

        </div>
      </div>

      <!-- Main Payments Table -->
      <div class="card border-0 shadow-sm rounded-3 bg-white overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0 font-size-xs">
            <thead class="bg-light text-muted">
              <tr>
                <th class="py-2.5 px-3">Invoice &amp; Date</th>
                <th class="py-2.5 px-3">Candidate / Customer</th>
                <th class="py-2.5 px-3">Membership Plan</th>
                <th class="py-2.5 px-3 text-end">Amount (INR)</th>
                <th class="py-2.5 px-3">Gateway &amp; Ref ID</th>
                <th class="py-2.5 px-3 text-center">Status</th>
                <th class="py-2.5 px-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of filteredPayments()">
                
                <!-- Invoice & Date -->
                <td class="py-2 px-3">
                  <div class="fw-bold font-monospace text-maroon">{{ p.invoice_number || 'INV-PENDING' }}</div>
                  <div class="text-muted font-size-xxs">
                    {{ p.paid_at ? (p.paid_at | date:'mediumDate') : (p.created_at | date:'mediumDate') }}
                    &bull; {{ (p.paid_at || p.created_at) | date:'shortTime' }}
                  </div>
                </td>

                <!-- Candidate / Customer -->
                <td class="py-2 px-3">
                  <div class="fw-bold text-dark">{{ p.user_id?.full_name || 'Member Candidate' }}</div>
                  <div class="text-muted font-size-xxs">
                    <span class="badge bg-gold-subtle text-dark me-1 font-monospace">{{ p.user_id?.matrimony_id || 'JS-ID' }}</span>
                    <span>{{ p.user_id?.mobile || 'No Mobile' }}</span>
                  </div>
                  <div class="text-muted font-size-xxs text-truncate" style="max-width: 180px;">
                    {{ p.user_id?.email || '' }}
                  </div>
                </td>

                <!-- Plan -->
                <td class="py-2 px-3">
                  <div class="fw-bold text-dark font-serif">{{ p.plan_id?.plan_name || 'Classic Plan' }}</div>
                  <div class="text-muted font-size-xxs">
                    <span class="badge bg-light text-dark border">{{ p.plan_id?.duration_days || 365 }} Days</span>
                    <span class="ms-1 text-success fw-semibold">{{ p.plan_id?.contact_views_limit || 50 }} Contacts</span>
                  </div>
                </td>

                <!-- Amount -->
                <td class="py-2 px-3 text-end">
                  <div class="fw-bold fs-6 text-dark">₹{{ p.total_paid_inr | number }}</div>
                  <div class="text-muted font-size-xxs">
                    Base: ₹{{ p.amount_inr | number }} + GST: ₹{{ p.gst_amount_inr | number }}
                  </div>
                </td>

                <!-- Gateway & Ref -->
                <td class="py-2 px-3">
                  <span class="badge bg-primary-subtle text-primary font-size-xxs mb-1 d-inline-block">
                    <i class="bi bi-credit-card me-1"></i> {{ p.gateway || 'RAZORPAY' }}
                  </span>
                  <div class="font-monospace text-muted font-size-xxs text-truncate" style="max-width: 170px;" [title]="p.gateway_payment_id || p.gateway_order_id">
                    {{ p.gateway_payment_id || p.gateway_order_id }}
                  </div>
                </td>

                <!-- Status -->
                <td class="py-2 px-3 text-center">
                  <span
                    class="badge px-2.5 py-1 rounded-pill"
                    [ngClass]="{
                      'bg-success': p.status === 'PAID',
                      'bg-warning text-dark': p.status === 'CREATED',
                      'bg-danger': p.status === 'FAILED',
                      'bg-secondary': p.status === 'REFUNDED'
                    }"
                  >
                    <i class="bi me-1" [ngClass]="p.status === 'PAID' ? 'bi-check-circle-fill' : 'bi-clock-fill'"></i>
                    {{ p.status }}
                  </span>
                </td>

                <!-- Action -->
                <td class="py-2 px-3 text-end">
                  <button type="button" class="btn btn-outline-secondary btn-sm py-1 px-2 font-size-xs" (click)="viewDetails(p)">
                    <i class="bi bi-eye"></i> Details
                  </button>
                </td>

              </tr>

              <tr *ngIf="filteredPayments().length === 0">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-receipt display-4 text-muted d-block mb-2"></i>
                  No payment transactions found matching criteria.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Transaction Details Modal -->
      <div *ngIf="selectedPayment()" class="modal d-block bg-dark bg-opacity-75 animate-fade-in" tabindex="-1" style="z-index: 1055;">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
            <div class="modal-header bg-maroon text-white py-3 px-4">
              <h6 class="modal-title font-serif fw-bold mb-0">
                <i class="bi bi-receipt me-1 text-gold"></i> Transaction Receipt &amp; Details
              </h6>
              <button type="button" class="btn-close btn-close-white" (click)="selectedPayment.set(null)"></button>
            </div>
            <div class="modal-body p-4 bg-light">
              <div class="card border-0 shadow-sm rounded-3 p-3 bg-white mb-3">
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Invoice Number:</span>
                  <span class="font-monospace fw-bold text-maroon">{{ selectedPayment()?.invoice_number }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Payment Status:</span>
                  <span class="badge bg-success">{{ selectedPayment()?.status }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Candidate Name:</span>
                  <strong class="text-dark">{{ selectedPayment()?.user_id?.full_name }}</strong>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Matrimony ID:</span>
                  <span class="font-monospace fw-bold text-dark">{{ selectedPayment()?.user_id?.matrimony_id }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Contact Mobile:</span>
                  <span>{{ selectedPayment()?.user_id?.mobile }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Membership Plan:</span>
                  <strong class="text-maroon">{{ selectedPayment()?.plan_id?.plan_name }}</strong>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Base Plan Price:</span>
                  <span>₹{{ selectedPayment()?.amount_inr | number }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">GST (18%):</span>
                  <span>₹{{ selectedPayment()?.gst_amount_inr | number }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small fw-bold">
                  <span>Total Amount Paid:</span>
                  <span class="text-success fs-6">₹{{ selectedPayment()?.total_paid_inr | number }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 border-bottom small">
                  <span class="text-muted">Gateway Order ID:</span>
                  <span class="font-monospace text-muted font-size-xs">{{ selectedPayment()?.gateway_order_id }}</span>
                </div>
                <div class="d-flex justify-content-between py-1 small">
                  <span class="text-muted">Razorpay Payment ID:</span>
                  <span class="font-monospace text-muted font-size-xs">{{ selectedPayment()?.gateway_payment_id || 'N/A' }}</span>
                </div>
              </div>
            </div>
            <div class="modal-footer py-2 px-4 bg-white border-top">
              <button type="button" class="btn btn-sm btn-outline-secondary" (click)="selectedPayment.set(null)">Close</button>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .font-size-xs { font-size: 0.75rem; }
    .font-size-xxs { font-size: 0.6875rem; }
    .text-maroon { color: #7A0C1E; }
    .btn-maroon { background-color: #7A0C1E; color: #fff; }
    .border-maroon { border-color: #7A0C1E !important; }
    .border-gold { border-color: #D4AF37 !important; }
    .bg-gold-subtle { background-color: rgba(212, 175, 55, 0.15); }
  `]
})
export class PaymentsPageComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastService);

  readonly payments = signal<any[]>([]);
  readonly meta = signal<any>(null);
  readonly selectedStatus = signal<string>('ALL');
  readonly selectedPayment = signal<any | null>(null);

  searchQuery = '';

  ngOnInit() {
    this.loadPayments();
  }

  loadPayments() {
    const params: any = { limit: 100 };
    if (this.selectedStatus() !== 'ALL') {
      params.status = this.selectedStatus();
    }
    if (this.searchQuery) {
      params.search = this.searchQuery;
    }

    this.adminApi.get<any[]>('admin/payments', params).subscribe({
      next: (res) => {
        this.payments.set(res.data || []);
        if (res.meta) {
          this.meta.set(res.meta);
        }
      },
      error: (err) => {
        console.error('Error fetching payments:', err);
      }
    });
  }

  setStatus(status: string) {
    this.selectedStatus.set(status);
    this.loadPayments();
  }

  viewDetails(p: any) {
    this.selectedPayment.set(p);
  }

  filteredPayments() {
    return this.payments();
  }

  totalRevenue(): number {
    return this.payments()
      .filter(p => p.status === 'PAID')
      .reduce((sum, p) => sum + (p.total_paid_inr || 0), 0);
  }

  paidCount(): number {
    return this.payments().filter(p => p.status === 'PAID').length;
  }

  createdCount(): number {
    return this.payments().filter(p => p.status === 'CREATED').length;
  }

  avgOrderValue(): number {
    const paid = this.payments().filter(p => p.status === 'PAID');
    if (paid.length === 0) return 0;
    return this.totalRevenue() / paid.length;
  }
}
