export interface Expense {
  id: number;
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
  original_input: string;
  created_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  error?: string;
  expense?: Expense;
  expenses?: Expense[];
  message?: string;
}

export interface CategoryConfig {
  icon: string;
  color: string;
  bg: string;
}

export const CATEGORY_MAP: Record<string, CategoryConfig> = {
  'Food & Dining': { icon: 'restaurant', color: '#ea580c', bg: '#fff7ed' },
  'Transport':     { icon: 'car',        color: '#2563eb', bg: '#eff6ff' },
  'Shopping':      { icon: 'cart',       color: '#9333ea', bg: '#faf5ff' },
  'Entertainment': { icon: 'film',       color: '#db2777', bg: '#fdf2f8' },
  'Bills & Utilities': { icon: 'receipt', color: '#0891b2', bg: '#ecfeff' },
  'Health':        { icon: 'fitness',    color: '#16a34a', bg: '#f0fdf4' },
  'Travel':        { icon: 'airplane',   color: '#0284c7', bg: '#f0f9ff' },
  'Other':         { icon: 'cube',       color: '#64748b', bg: '#f8fafc' },
};

export function getCategoryConfig(category: string): CategoryConfig {
  return CATEGORY_MAP[category] ?? CATEGORY_MAP['Other'];
}
