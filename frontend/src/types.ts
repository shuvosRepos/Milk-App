export interface Customer {
  _id: string;
  name: string;
  phone?: string;
  address?: string;
  defaultQuantity: number;
  pricePerLitre: number;
  isActive: boolean;
  createdAt: string;
}

export interface Delivery {
  _id?: string;
  customerId: string;
  date: string;
  quantity: number;
  status: 'delivered' | 'skipped';
  notes?: string;
  isSaved?: boolean;
}

export interface MergedDelivery {
  customer: Customer;
  delivery: Delivery;
}

export interface Payment {
  _id?: string;
  customerId: {
    _id: string;
    name: string;
  } | string;
  month: number;
  year: number;
  amountPaid: number;
  paymentDate: string;
  notes?: string;
}

export interface MonthlyReport {
  customer: Customer;
  deliveriesCount: number;
  deliveredDays: number;
  skippedDays: number;
  totalLitres: number;
  totalAmount: number;
  amountPaid: number;
  balance: number;
  deliveryLogs: {
    date: string;
    quantity: number;
    status: 'delivered' | 'skipped';
    notes?: string;
  }[];
}

export interface DashboardStats {
  today: {
    date: string;
    totalCustomers: number;
    deliveredLitres: number;
    deliveredCount: number;
    skippedCount: number;
    pendingCount: number;
  };
  monthly: {
    month: number;
    year: number;
    totalLitres: number;
    totalSales: number;
    totalPayments: number;
    pendingBalance: number;
  };
}
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
