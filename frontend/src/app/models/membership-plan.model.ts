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

export const DEFAULT_MEMBERSHIP_PLANS: MembershipPlanItem[] = [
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

export function formatPlanDuration(days: number): string {
  if (!days) return 'Lifetime';
  if (days >= 720) return `${Math.round(days / 365)} Years`;
  if (days >= 360) return '1 Year';
  if (days >= 30) return `${Math.round(days / 30)} Months`;
  return `${days} Days`;
}

export function mapApiPlanToItem(p: any): MembershipPlanItem {
  const periodStr = formatPlanDuration(p.duration_days);
  const isGold = p.plan_code === 'CLASSIC_GOLD' || p.is_popular;
  return {
    id: p.plan_id || p._id,
    code: p.plan_code,
    name: p.plan_name,
    price_inr: p.price_inr,
    price: p.price_inr === 0 ? 'Free' : `₹${Number(p.price_inr).toLocaleString('en-IN')}`,
    period: periodStr,
    tokensBadge: p.subtitle || `${p.contact_views_limit} Contact Tokens / ${periodStr}`,
    badge: p.badge || (isGold ? 'Most Popular' : ''),
    isPopular: isGold,
    duration_days: p.duration_days,
    contact_views: p.contact_views_limit,
    interests_limit: p.interests_limit || 9999,
    features:
      p.features && p.features.length > 0
        ? p.features
        : [
            `Valid for ${periodStr}`,
            `View ${p.contact_views_limit} contact numbers`,
            'Express interest to unlimited profiles',
            'Send messages to members',
            'Advanced search & Profile ID search'
          ],
    btnText: 'Select Plan',
    btnClass: isGold ? 'btn-popular-gold' : 'btn-card-gold'
  };
}
