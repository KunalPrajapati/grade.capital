import Database from 'better-sqlite3';
import path from 'path';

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

export interface ExpenseInput {
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
  original_input: string;
}

let db: Database.Database;

export function initDatabase(): void {
  const dbPath = path.join(__dirname, '..', '..', 'expenses.db');
  db = new Database(dbPath);

  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount DECIMAL(10,2) NOT NULL,
      currency VARCHAR(3) NOT NULL DEFAULT 'INR',
      category VARCHAR(50) NOT NULL,
      description TEXT NOT NULL,
      merchant VARCHAR(100),
      original_input TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export function createExpense(input: ExpenseInput): Expense {
  const stmt = db.prepare(`
    INSERT INTO expenses (amount, currency, category, description, merchant, original_input)
    VALUES (@amount, @currency, @category, @description, @merchant, @original_input)
  `);

  const result = stmt.run(input);

  const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid) as Expense;
  return expense;
}

export function getAllExpenses(): Expense[] {
  const stmt = db.prepare('SELECT * FROM expenses ORDER BY created_at DESC');
  return stmt.all() as Expense[];
}

export function getExpenseById(id: number): Expense | undefined {
  const stmt = db.prepare('SELECT * FROM expenses WHERE id = ?');
  return stmt.get(id) as Expense | undefined;
}

export interface ExpenseUpdate {
  amount?: number;
  currency?: string;
  category?: string;
  description?: string;
  merchant?: string | null;
}

export function updateExpense(id: number, updates: ExpenseUpdate): Expense | null {
  const existing = getExpenseById(id);
  if (!existing) return null;

  const fields: string[] = [];
  const values: any = { id };

  if (updates.amount !== undefined) { fields.push('amount = @amount'); values.amount = updates.amount; }
  if (updates.currency !== undefined) { fields.push('currency = @currency'); values.currency = updates.currency; }
  if (updates.category !== undefined) { fields.push('category = @category'); values.category = updates.category; }
  if (updates.description !== undefined) { fields.push('description = @description'); values.description = updates.description; }
  if (updates.merchant !== undefined) { fields.push('merchant = @merchant'); values.merchant = updates.merchant; }

  if (fields.length === 0) return existing;

  const stmt = db.prepare(`UPDATE expenses SET ${fields.join(', ')} WHERE id = @id`);
  stmt.run(values);

  return getExpenseById(id) as Expense;
}

export function deleteExpense(id: number): boolean {
  const existing = getExpenseById(id);
  if (!existing) return false;

  const stmt = db.prepare('DELETE FROM expenses WHERE id = ?');
  stmt.run(id);
  return true;
}
