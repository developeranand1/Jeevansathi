import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface FaqItem {
  id: number;
  category: 'general' | 'kundli' | 'membership' | 'safety';
  question: string;
  answer: string;
  isOpen?: boolean;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.css']
})
export class FaqComponent {
  searchQuery = signal<string>('');
  selectedCategory = signal<'all' | 'general' | 'kundli' | 'membership' | 'safety'>('all');

  readonly faqs = signal<FaqItem[]>([
    {
      id: 1,
      category: 'general',
      question: 'How do I create a free matrimonial profile on Jeevansathi Marriage?',
      answer: 'Creating a profile is 100% free! Simply click on "Register Free" on our website, select whether the profile is for Self, Son, Daughter, Brother, or Sister, enter basic candidate information, and verify your mobile number with a one-time OTP. You can then add photos, education, and partner preferences.',
      isOpen: true
    },
    {
      id: 2,
      category: 'general',
      question: 'Can parents or siblings create a profile on behalf of a candidate?',
      answer: 'Yes, absolutely! Over 65% of matrimonial profiles on Jeevansathi Marriage are created and managed by loving parents or guardians. During registration, simply choose "Profile Created By: Parent" to get personalized family-oriented match suggestions.',
      isOpen: false
    },
    {
      id: 3,
      category: 'kundli',
      question: 'How does the 36-Guna Ashtakoot Kundli Milan work?',
      answer: 'Our Vedic astrological matching engine calculates all 8 Ashtakoot Kutas: Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7), and Nadi (8), totaling 36 Gunas. A score of 18 or above is considered favorable for marriage, and 28+ is deemed outstanding.',
      isOpen: false
    },
    {
      id: 4,
      category: 'kundli',
      question: 'What if a candidate is Manglik? Does the system verify Manglik Dosha?',
      answer: 'Yes. Our system checks Manglik alignment (Anshik or Purna Manglik) based on Vedic planetary positions of Mars. We suggest suitable Manglik matches or remedial solutions verified by certified matrimonial astrologers.',
      isOpen: false
    },
    {
      id: 5,
      category: 'membership',
      question: 'What is the difference between Free and Classic Membership Plans?',
      answer: 'Free members can browse profiles, send initial express interests, and preview basic Kundli scores. Upgrading to a Classic Membership (Classic, Classic Plus, Classic Gold, Classic Diamond, or Classic Platinum) allows you to directly view verified WhatsApp and mobile numbers, send messages, access full 36-Guna reports, and receive priority spotlight views.',
      isOpen: false
    },
    {
      id: 6,
      category: 'membership',
      question: 'What are Contact Tokens and how do they work?',
      answer: 'Contact Tokens represent the number of verified candidate contact numbers you can view and call. For example, Classic Gold provides 170 Contact Tokens valid for 1 Year. Once unlocked, that contact number remains permanently visible in your dashboard.',
      isOpen: false
    },
    {
      id: 7,
      category: 'membership',
      question: 'Which payment methods are accepted for upgrading?',
      answer: 'We accept all major Indian payment methods with 0% extra convenience fee: UPI (Google Pay, PhonePe, Paytm, BHIM), NetBanking across 50+ Indian banks, Debit Cards, and Credit Cards via 256-bit secure gateway.',
      isOpen: false
    },
    {
      id: 8,
      category: 'safety',
      question: 'How does Jeevansathi Marriage verify candidate profiles?',
      answer: 'Every candidate undergoes multi-step screening including mobile OTP verification, manual photo review, and Government ID (Aadhaar / Voter ID / Passport) verification. Profiles with the green checkmark badge are 100% ID verified.',
      isOpen: false
    },
    {
      id: 9,
      category: 'safety',
      question: 'Can I keep my matrimonial photo private?',
      answer: 'Yes! You can choose to show your photo to all members, or keep it "Visible only to Members I Accept Interest From". You can also add a privacy passcode or request our team to blur your photo.',
      isOpen: false
    },
    {
      id: 10,
      category: 'safety',
      question: 'What should I do if I encounter a suspicious profile or financial request?',
      answer: 'Never transfer money, loan funds, or send expensive gifts to anyone you meet on any matrimonial site. If any profile solicits money or behaves inappropriately, click "Report Profile" on their biodata card or contact our Grievance Officer immediately on +91 8318040281.',
      isOpen: false
    }
  ]);

  readonly filteredFaqs = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();

    return this.faqs().filter(item => {
      const matchCat = cat === 'all' || item.category === cat;
      const matchQuery = !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  });

  toggleFaq(id: number): void {
    this.faqs.update(list =>
      list.map(item => item.id === id ? { ...item, isOpen: !item.isOpen } : item)
    );
  }

  setCategory(cat: 'all' | 'general' | 'kundli' | 'membership' | 'safety'): void {
    this.selectedCategory.set(cat);
  }
}

