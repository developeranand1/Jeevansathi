import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { UserDashboardComponent } from './pages/user-dashboard/user-dashboard.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { ContactComponent } from './pages/contact/contact.component';
import { PrivacyPolicyComponent } from './pages/privacy-policy/privacy-policy.component';
import { FaqComponent } from './pages/faq/faq.component';
import { DisclaimerComponent } from './pages/disclaimer/disclaimer.component';
import { TermsComponent } from './pages/terms/terms.component';
import { SafetyComponent } from './pages/safety/safety.component';
import { PlanDetailsComponent } from './pages/plan-details/plan-details.component';
import { PaymentGatewayComponent } from './pages/payment-gateway/payment-gateway.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Jeevansathi Marriage - Leading Indian Matrimonial Service' },
  { path: 'payment-gateway', component: PaymentGatewayComponent, title: 'Payment Gateway (UPI QR) | Jeevansathi Marriage' },
  { path: 'payment', redirectTo: 'payment-gateway', pathMatch: 'full' },
  { path: 'plan-details', redirectTo: 'plan-details/CLASSIC_GOLD', pathMatch: 'full' },
  { path: 'plan-details/:code', component: PlanDetailsComponent, title: 'Membership Plan Details & UPI Payment | Jeevansathi Marriage' },
  { path: 'login', component: LoginComponent, title: 'Login | Jeevansathi Marriage' },
  { path: 'register', component: RegisterComponent, title: 'Free Matrimonial Registration | Jeevansathi Marriage' },
  { path: 'dashboard', component: UserDashboardComponent, title: 'My Matrimonial Dashboard | Jeevansathi Marriage' },
  { path: 'about-us', component: AboutUsComponent, title: 'About Us | Jeevansathi Marriage' },
  { path: 'about', redirectTo: 'about-us' },
  { path: 'contact', component: ContactComponent, title: 'Contact Us & Office Location | Jeevansathi Marriage' },
  { path: 'contact-us', redirectTo: 'contact' },
  { path: 'privacy-policy', component: PrivacyPolicyComponent, title: 'Privacy Policy | Jeevansathi Marriage' },
  { path: 'privacy', redirectTo: 'privacy-policy' },
  { path: 'faq', component: FaqComponent, title: 'Frequently Asked Questions | Jeevansathi Marriage' },
  { path: 'faqs', redirectTo: 'faq' },
  { path: 'disclaimer', component: DisclaimerComponent, title: 'Disclaimer & Safety Advisory | Jeevansathi Marriage' },
  { path: 'terms-and-conditions', component: TermsComponent, title: 'Terms & Conditions of Service | Jeevansathi Marriage' },
  { path: 'terms', redirectTo: 'terms-and-conditions' },
  { path: 'safety', component: SafetyComponent, title: 'Safe Matrimony Guide | Jeevansathi Marriage' },
  { path: '**', redirectTo: '' }
];
