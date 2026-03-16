import { Expense } from '../types';
import {
  isOnline,
  getCachedExpenses,
  cacheExpenses,
  enqueueAction,
} from './offlineCache';

const API_BASE_URL = 'http://192.168.29.164:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || `Request failed with status ${res.status}`);
    }

    return data;
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export async function addExpense(input: string): Promise<Expense> {
  if (!(await isOnline())) {
    await enqueueAction({ type: 'add', payload: { input } });
    throw new Error('You are offline. Expense queued and will be added when back online.');
  }

  const data = await request<{ success: boolean; expense: Expense; error?: string }>(
    '/api/expenses',
    {
      method: 'POST',
      body: JSON.stringify({ input }),
    }
  );

  if (!data.success || !data.expense) {
    throw new Error(data.error || 'Failed to add expense.');
  }

  const cached = await getCachedExpenses();
  await cacheExpenses([data.expense, ...cached]);

  return data.expense;
}

export async function getExpenses(): Promise<Expense[]> {
  if (!(await isOnline())) {
    return getCachedExpenses();
  }

  try {
    const data = await request<{ success: boolean; expenses: Expense[] }>('/api/expenses');
    const expenses = data.expenses || [];
    await cacheExpenses(expenses);
    return expenses;
  } catch {
    return getCachedExpenses();
  }
}

export interface ExpenseUpdatePayload {
  amount?: number;
  currency?: string;
  category?: string;
  description?: string;
  merchant?: string | null;
}

export async function updateExpense(id: number, updates: ExpenseUpdatePayload): Promise<Expense> {
  if (!(await isOnline())) {
    await enqueueAction({ type: 'update', payload: { id, updates } });
    throw new Error('You are offline. Update queued and will sync when back online.');
  }

  const data = await request<{ success: boolean; expense: Expense; error?: string }>(
    `/api/expenses/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(updates),
    }
  );

  if (!data.success || !data.expense) {
    throw new Error(data.error || 'Failed to update expense.');
  }

  const cached = await getCachedExpenses();
  await cacheExpenses(cached.map(e => e.id === id ? data.expense! : e));

  return data.expense;
}

export async function deleteExpense(id: number): Promise<void> {
  if (!(await isOnline())) {
    await enqueueAction({ type: 'delete', payload: { id } });
    throw new Error('You are offline. Delete queued and will sync when back online.');
  }

  const data = await request<{ success: boolean; error?: string }>(
    `/api/expenses/${id}`,
    { method: 'DELETE' }
  );

  if (!data.success) {
    throw new Error(data.error || 'Failed to delete expense.');
  }

  const cached = await getCachedExpenses();
  await cacheExpenses(cached.filter(e => e.id !== id));
}

export async function syncOfflineQueue(): Promise<number> {
  if (!(await isOnline())) return 0;

  const { getQueue, removeFromQueue, clearQueue } = await import('./offlineCache');
  const queue = await getQueue();
  if (queue.length === 0) return 0;

  let synced = 0;

  for (const action of queue) {
    try {
      switch (action.type) {
        case 'add':
          await request('/api/expenses', {
            method: 'POST',
            body: JSON.stringify(action.payload),
          });
          break;
        case 'update':
          if (action.payload.id > 0) {
            await request(`/api/expenses/${action.payload.id}`, {
              method: 'PUT',
              body: JSON.stringify(action.payload.updates),
            });
          }
          break;
        case 'delete':
          if (action.payload.id > 0) {
            await request(`/api/expenses/${action.payload.id}`, {
              method: 'DELETE',
            });
          }
          break;
      }
      await removeFromQueue(action.id);
      synced++;
    } catch {
      break;
    }
  }

  if (synced > 0) {
    try {
      const data = await request<{ success: boolean; expenses: Expense[] }>('/api/expenses');
      await cacheExpenses(data.expenses || []);
    } catch {
      console.error('Failed to sync offline queue');
      return synced;
    }
  }

  return synced;
}
