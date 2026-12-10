import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  DEFAULT_MEMBERSHIP_PLANS,
  MembershipPlanItem,
  mapApiPlanToItem
} from '../../models/membership-plan.model';
import { ApiService } from '../../services/api.service';

export type { MembershipPlanItem };

@Component({
  selector: 'app-pricing-plans',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pricing-plans.component.html',
  styleUrls: ['./pricing-plans.component.css']
})
export class PricingPlansComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);

  plans: MembershipPlanItem[] = [...DEFAULT_MEMBERSHIP_PLANS];

  ngOnInit(): void {
    this.loadDynamicPlans();
  }

  loadDynamicPlans(): void {
    this.apiService.get<any[]>('membership/plans').subscribe({
      next: (res: any) => {
        if (res && res.data && res.data.length > 0) {
          this.plans = res.data.map(mapApiPlanToItem);
        }
      },
      error: () => {
        // Keeps default plans as reliable fallback
      }
    });
  }

  openCheckout(plan: MembershipPlanItem): void {
    this.router.navigate(['/plan-details', plan.code], { state: { plan } });
  }
}
