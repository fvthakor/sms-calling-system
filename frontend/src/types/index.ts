export type Role = 'SUPERADMIN' | 'USER';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  credits: number;
  plan?: Plan;
  createdAt: string;
}

export interface Plan {
  id: string;
  name: string;
  description?: string;
  smsLimit: number;
  callLimit: number;
  price: number;
  isActive: boolean;
  createdAt: string;
}

export interface TwilioCredential {
  id: string;
  accountSid: string;
  phoneNumber: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface UsageLog {
  id: string;
  userId: string;
  type: 'SMS' | 'CALL';
  amount: number;
  cost: number;
  creditsUsed: number;
  description?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'CREDIT_PURCHASE' | 'CREDIT_USAGE' | 'REFUND';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
}

export interface UsageStats {
  totalUsers?: number;
  totalSms: number;
  totalCalls: number;
  smsCost: number;
  callCost: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreditsResponse {
  credits: number;
  transactions: Transaction[];
}