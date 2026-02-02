
export const MONTHLY_TARGET = 350000;
export const INCENTIVE_THRESHOLD = 0.6; // 60%
export const SUPERVISORS = [
  "ملك المالكي",
  "فاطمة بامانع",
  "مهند الشاعري",
  "عبدالمجيد الأحمدي",
  "إيمان مفرح",
  "خلود إسماعيل"
];

export enum PaymentType {
  FULL_DECEASED = 'سداد كامل - متوفي',
  FULL_ALIVE = 'سداد كامل - حي',
  SETTLEMENT = 'سداد بالتسوية',
  RESCHEDULING = 'جدولة',
  CHECK = 'شيك',
  PARTIAL = 'سداد جزئي'
}

export enum CollectionStatus {
  PROMISED = 'وعد سداد',
  NO_ANSWER = 'بدون اجابه',
  WRONG_DATA = 'بيانات خاطئة',
  CALLBACK = 'Call Back',
  DECEASED = 'متوفي',
  HOPELESS = 'ميؤوس',
  SETTLED = 'تم السداد',
  REFUSED = 'رافض الدفع'
}

export interface User {
  collectorName: string;
  username: string;
  password: string;
  isAdmin?: boolean;
}

export interface Customer {
  id: string;
  accountNumber: string; 
  amount: number; 
  status: CollectionStatus; 
  name: string; 
  idNumber: string; 
  mobile: string; 
  collectorName: string; 
  supervisorName: string; 
  product: 'PF' | 'AL' | 'CC'; 
  debtAge: string; 
  paymentType?: PaymentType;
  paymentAmount: number;
  discountRate: number;
  salaryClient: 'Yes' | 'No';
  isDeceased: 'Yes' | 'No';
  hasLegalCase: 'Yes' | 'No';
  orderNotes?: string;
  followUpDate?: string;
  // Metadata fields from Excel import and detailed tracking
  fixation?: string;
  businessEvaluation?: 'Yes' | 'No';
  freezeDate?: string;
  ageOver60?: 'Yes' | 'No';
  unarchivedBond?: 'Yes' | 'No';
  caseNumber?: string;
  executiveReferenceNumber?: string;
  courtName?: string;
  sabilOrderNumber?: string;
  settlementAmount?: number;
}

export interface ComputedMetrics {
  weightedAchievement: number; // Operational Quality Score
  targetAchievement: number; // % Target Achieved
  isEligibleForIncentive: boolean; // >= 60%
  earlyDelinquencyGold: boolean; // 0-2 years, no legal, alive
  agingClassification: '0-2' | '2-6' | '6-12' | '12-24' | '+24';
}
