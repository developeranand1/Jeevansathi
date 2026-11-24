import { Component, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatrimonyService } from '../../services/matrimony.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnDestroy {
  private readonly router = inject(Router);
  readonly matrimonyService = inject(MatrimonyService);
  readonly apiService = inject(ApiService);

  readonly currentStep = signal<number>(1);
  readonly isSubmitted = signal<boolean>(false);
  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly registeredUser = signal<any | null>(null);
  readonly redirectCountdown = signal<number>(4);
  private countdownTimer: any = null;

  // Comprehensive Reactive Registration Form
  readonly regForm = new FormGroup({
    // Step 1: Personal & Account Basics
    profileFor: new FormControl<string>('Self', { nonNullable: true, validators: [Validators.required] }),
    fullName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    gender: new FormControl<'bride' | 'groom'>('bride', { nonNullable: true, validators: [Validators.required] }),
    dob: new FormControl<string>('1998-05-15', { nonNullable: true, validators: [Validators.required] }),
    height: new FormControl<string>(`5' 5" (165 cm)`, { nonNullable: true }),
    maritalStatus: new FormControl<string>('Never Married', { nonNullable: true }),
    mobile: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)] }),
    email: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl<string>('Pass@1234', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),

    // Step 2: Religion, Community & Astrology
    religion: new FormControl<string>('Hindu', { nonNullable: true, validators: [Validators.required] }),
    caste: new FormControl<string>('Brahmin', { nonNullable: true, validators: [Validators.required] }),
    subCaste: new FormControl<string>('Gaur', { nonNullable: true }),
    gotra: new FormControl<string>('Shandilya', { nonNullable: true }),
    motherTongue: new FormControl<string>('Hindi', { nonNullable: true, validators: [Validators.required] }),
    manglik: new FormControl<string>('Non-Manglik', { nonNullable: true }),
    rashi: new FormControl<string>('Mesh (Aries)', { nonNullable: true }),
    nakshatra: new FormControl<string>('Ashwini', { nonNullable: true }),

    // Step 3: Education & Career
    education: new FormControl<string>('B.Tech / B.E.', { nonNullable: true, validators: [Validators.required] }),
    institute: new FormControl<string>('', { nonNullable: true }),
    employedIn: new FormControl<string>('Private Sector / MNC', { nonNullable: true }),
    profession: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    company: new FormControl<string>('', { nonNullable: true }),
    income: new FormControl<string>('₹20 - ₹30 Lakhs', { nonNullable: true }),
    city: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    state: new FormControl<string>('Delhi NCR', { nonNullable: true }),

    // Step 4: Family Details
    fatherOccupation: new FormControl<string>('Civil Engineer (Govt.)', { nonNullable: true }),
    motherOccupation: new FormControl<string>('Homemaker', { nonNullable: true }),
    siblings: new FormControl<string>('1 Brother, 1 Sister', { nonNullable: true }),
    familyType: new FormControl<string>('Nuclear', { nonNullable: true }),
    familyValues: new FormControl<string>('Moderate', { nonNullable: true }),
    familyOrigin: new FormControl<string>('Jaipur, Rajasthan', { nonNullable: true }),

    // Step 5: Partner Preferences & Bio
    partnerMinAge: new FormControl<number>(24, { nonNullable: true }),
    partnerMaxAge: new FormControl<number>(30, { nonNullable: true }),
    partnerPreferredCities: new FormControl<string>('Delhi NCR, Mumbai, Bengaluru', { nonNullable: true }),
    partnerEducationPref: new FormControl<string>('Post Graduate / Professional Degree', { nonNullable: true }),
    aboutMe: new FormControl<string>('', { nonNullable: true })
  });

  isFieldInvalid(name: string): boolean {
    const control = this.regForm.get(name);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  validateStep(step: number): boolean {
    let fields: string[] = [];
    if (step === 1) {
      fields = ['fullName', 'mobile', 'email', 'password', 'dob'];
    } else if (step === 2) {
      fields = ['religion', 'caste', 'motherTongue'];
    } else if (step === 3) {
      fields = ['education', 'profession', 'city'];
    }

    let valid = true;
    for (const f of fields) {
      const c = this.regForm.get(f);
      if (c && c.invalid) {
        c.markAsTouched();
        c.markAsDirty();
        valid = false;
      }
    }
    return valid;
  }

  goToStep(stepNumber: number): void {
    if (stepNumber < this.currentStep()) {
      this.currentStep.set(stepNumber);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } else if (this.validateStep(this.currentStep())) {
      this.currentStep.set(stepNumber);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } else {
      this.showStepValidationError(this.currentStep());
    }
  }

  nextStep(): void {
    if (!this.validateStep(this.currentStep())) {
      this.showStepValidationError(this.currentStep());
      return;
    }

    if (this.currentStep() < 5) {
      this.currentStep.update(s => s + 1);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  }

  prevStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update(s => s - 1);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  }

  private showStepValidationError(step: number): void {
    const msgs: Record<number, string> = {
      1: 'Kripya Full Name, 10-digit Mobile Number aur Email fill karein.',
      2: 'Kripya Religion, Caste aur Mother Tongue chunein.',
      3: 'Kripya Education, Profession aur Working City fill karein.'
    };
    const msg = msgs[step] || 'Kripya sabhi mandatory fields bharein.';
    this.matrimonyService.showToast(msg, 'warning');
  }

  onSubmit(): void {
    this.errorMessage.set(null);

    // Validate sequentially
    if (!this.validateStep(1)) {
      this.currentStep.set(1);
      this.showStepValidationError(1);
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }
    if (!this.validateStep(2)) {
      this.currentStep.set(2);
      this.showStepValidationError(2);
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }
    if (!this.validateStep(3)) {
      this.currentStep.set(3);
      this.showStepValidationError(3);
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }

    if (this.regForm.invalid) {
      this.matrimonyService.showToast('Please check the form for errors.', 'warning');
      return;
    }

    const val = this.regForm.getRawValue();
    this.isLoading.set(true);

    const userNameGen = (val.fullName.replace(/\s+/g, '_').toLowerCase() + Math.floor(100 + Math.random() * 900)).substring(0, 18);

    const payload = {
      full_name: val.fullName,
      user_name: userNameGen,
      email: val.email,
      mobile: val.mobile,
      password: val.password || 'Pass@1234',
      gender: val.gender === 'groom' ? 'GROOM' : 'BRIDE',
      profile_for: val.profileFor.toUpperCase(),
      date_of_birth: val.dob,
      religion: val.religion,
      caste: val.caste,
      sub_caste: val.subCaste,
      gotra: val.gotra,
      mother_tongue: val.motherTongue,
      city: val.city || 'Delhi',
      state: val.state || 'Delhi NCR',
      highest_education: val.education,
      employed_in: 'PRIVATE',
      marital_status: 'NEVER_MARRIED',
      profession: val.profession || 'Professional'
    };

    this.apiService.post<any>('auth/register', payload).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.isSubmitted.set(true);
        this.errorMessage.set(null);

        const userData = res.data?.user || res.data || {};
        const matrimonyId = userData?.matrimony_id || `JS-${Math.floor(10000 + Math.random() * 90000)}`;
        userData.matrimony_id = matrimonyId;

        if (res.data?.access_token) {
          localStorage.setItem('user_token', res.data.access_token);
          localStorage.setItem('auth_token', res.data.access_token);
        }
        localStorage.setItem('user_data', JSON.stringify(userData));
        this.matrimonyService.setCurrentUser(userData);

        this.registeredUser.set({
          ...userData,
          matrimony_id: matrimonyId,
          full_name: val.fullName,
          email: val.email,
          mobile: val.mobile,
          gender: val.gender === 'groom' ? 'Groom (Male)' : 'Bride (Female)',
          caste: val.caste,
          religion: val.religion,
          city: val.city
        });

        this.matrimonyService.showToast(
          `🎉 Badhaai Ho! Registration Successful! Matrimony ID: ${matrimonyId}`,
          'success'
        );
        window.scrollTo({ top: 80, behavior: 'smooth' });

        // Start countdown to redirect to dashboard
        this.redirectCountdown.set(4);
        this.countdownTimer = setInterval(() => {
          this.redirectCountdown.update(c => {
            if (c <= 1) {
              this.goToDashboard();
              return 0;
            }
            return c - 1;
          });
        }, 1000);
      },
      error: (err: any) => {
        this.isLoading.set(false);
        const rawMsg = err.message || '';
        let userFriendlyMsg = rawMsg;

        if (rawMsg.toLowerCase().includes('mobile') || rawMsg.toLowerCase().includes('phone')) {
          userFriendlyMsg = 'Yeh Mobile number pehle se registered hai! Kripya Login karein ya doosra number dalein.';
        } else if (rawMsg.toLowerCase().includes('email')) {
          userFriendlyMsg = 'Yeh Email address pehle se registered hai! Kripya Login karein ya doosra email dalein.';
        } else if (rawMsg.toLowerCase().includes('user') || rawMsg.toLowerCase().includes('username')) {
          userFriendlyMsg = 'Candidate username pehle se registered hai. Kripya punah prayas karein.';
        } else {
          userFriendlyMsg = rawMsg || 'Registration failed. Kripya details check karke punah prayas karein.';
        }

        this.errorMessage.set(userFriendlyMsg);
        this.matrimonyService.showToast(userFriendlyMsg, 'error');
        window.scrollTo({ top: 100, behavior: 'smooth' });
      }
    });
  }

  goToDashboard(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    this.router.navigate(['/dashboard']);
  }

  ngOnDestroy(): void {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }
  }
}
