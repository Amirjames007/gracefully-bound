import type { Timestamp } from 'firebase/firestore';

export type Gender = 'Male' | 'Female';
export type MaritalStatus = 'Never Married' | 'Divorced' | 'Widowed' | 'Separated';
export type ProfileStatus = 'active' | 'pending_review' | 'suspended';
export type RequestStatus = 'pending' | 'contacted' | 'fee_paid' | 'connected' | 'rejected';
export type MediatorRole = 'mediator';
export type ReportStatus = 'open' | 'reviewed' | 'actioned';

export const APP_NAME = 'Christian Marriage';
export const PROJECT_NAME = 'Gracefully Bound';
export const DELETE_ACCOUNT_URL = 'https://gracefullybound.app/account-deletion';

// Google AdMob feature flag & official Google test unit IDs only
export const ADS_ENABLED = true;
export const ADMOB_TEST_BANNER_ID = 'ca-app-pub-3940256099942544/6300978111';
export const ADMOB_TEST_INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';

export const MEDIATOR_FEE_EN =
  'Mediator service fee: Rs 1,000 for facilitating contact between the two parties. The mediator will contact you on WhatsApp.';
export const MEDIATOR_FEE_UR =
  'میڈی ایٹر سروس فیس: دونوں فریقین کے درمیان رابطہ کروانے کی فیس 1,000 روپے ہے۔ میڈی ایٹر آپ سے واٹس ایپ پر رابطہ کرے گا۔';

export const HEIGHT_OPTIONS = [
  "4'10\"", "4'11\"",
  "5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"", "5'5\"", "5'6\"", "5'7\"", "5'8\"", "5'9\"", "5'10\"", "5'11\"",
  "6'0\"", "6'1\"", "6'2\"", "6'3\"", "6'4\"", "6'5\"", "6'6\"", "6'7\"", "6'8\"",
] as const;

export const MARITAL_STATUS_OPTIONS: readonly MaritalStatus[] = [
  'Never Married',
  'Divorced',
  'Widowed',
  'Separated',
];

export const CITY_OPTIONS: readonly string[] = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Gujranwala',
  'Sialkot',
  'Multan',
  'Peshawar',
  'Quetta',
  'Hyderabad',
  'Sargodha',
  'Bahawalpur',
  'Jhelum',
  'Gujrat',
  'Sheikhupura',
  'Kasur',
  'Sahiwal',
  'Okara',
  'Abbottabad',
];

export const REPORT_REASONS: readonly string[] = [
  'Fake or misleading profile',
  'Inappropriate or disrespectful bio',
  'Already married or non-serious intent',
  'Harassment or safety concern',
  'Not from the Christian community',
  'Other',
];

export const FIELD_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 80,
  ageMin: 18,
  ageMax: 80,
  educationMin: 2,
  educationMax: 100,
  cityMin: 2,
  cityMax: 60,
  occupationMin: 2,
  occupationMax: 100,
  casteMin: 1,
  casteMax: 60,
  aboutMeMin: 10,
  aboutMeMax: 300,
  mediatorNotesMax: 500,
  reportDetailsMax: 500,
} as const;

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  gender: Gender;
  age: number;
  height: string;
  education: string;
  city: string;
  occupation: string;
  maritalStatus: MaritalStatus;
  caste: string;
  aboutMe: string;
  profileStatus: ProfileStatus;
  referredBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ProfileFormInput {
  fullName: string;
  gender: Gender;
  age: number;
  height: string;
  education: string;
  city: string;
  occupation: string;
  maritalStatus: MaritalStatus;
  caste: string;
  whatsappNumber: string;
  aboutMe: string;
}

export interface PrivateContact {
  whatsappNumber: string;
}

export interface ConnectionRequest {
  requestId: string;
  senderUid: string;
  senderName: string;
  senderCity: string;
  receiverUid: string;
  receiverName: string;
  receiverCity: string;
  status: RequestStatus;
  mediatorNotes: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ShareLink {
  uid: string;
  shareCode: string;
  totalClicks: number;
  totalSignups: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ShareClick {
  clickId: string;
  shareCode: string;
  sharerUid: string;
  clickedAt: Timestamp;
  signedUpUid: string;
}

export interface MediatorRecord {
  uid: string;
  email: string;
  role: MediatorRole;
  createdAt: Timestamp;
}

export interface SafetyReport {
  reportId: string;
  reporterUid: string;
  reportedUid: string;
  reason: string;
  details: string;
  status: ReportStatus;
  createdAt: Timestamp;
}

export interface MatchFilters {
  citySearch: string;
  ageMin: number;
  ageMax: number;
  maritalStatus: MaritalStatus | 'All';
  caste: string;
}

export type AppRoute =
  | 'home'
  | 'profile'
  | 'requests'
  | 'share'
  | 'mediator'
  | 'settings'
  | 'privacy'
  | 'terms';
