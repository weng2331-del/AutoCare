
export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN'
}

export enum PaymentMethod {
  CASH = 'Cash',
  TNG = 'Touch \'n Go',
  DUITNOW = 'DuitNow',
  CREDIT_CARD = 'Credit Card',
  ONLINE_BANKING = 'Online Banking',
  PENDING = 'Pending'
}

export interface User {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
}

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  vehicleInfo: string;
  date: string;
  time: string;
  serviceType: string;
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  description: string;
}

export interface InventoryItem {
  id: string;
  partName: string;
  category: string;
  quantity: number;
  minThreshold: number;
  price: number;
  lastRestocked: string;
  imageUrl?: string;
}

export interface ServiceRecord {
  id: string;
  appointmentId: string;
  customerId: string;
  staffId: string;
  date: string;
  technicalReport: string;
  aiSummary: string;
  followUpSuggestions: string;
  partsUsed: { partId: string; name: string; quantity: number; cost: number }[];
  laborCost: number;
  totalCost: number;
}

export interface Invoice {
  id: string;
  serviceId: string;
  customerId: string;
  customerName: string;
  amount: number;
  date: string;
  status: 'UNPAID' | 'PAID' | 'OVERDUE';
  paymentMethod?: PaymentMethod;
}
