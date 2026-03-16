import { Router, Request, Response } from 'express';
import { parseExpense } from '../services/aiParser';
import { createExpense, getAllExpenses, deleteExpense, updateExpense } from '../database';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { input } = req.body;

    if (!input || typeof input !== 'string' || !input.trim()) {
      res.status(400).json({
        success: false,
        error: 'Input text is required.',
      });
      return;
    }

    const parsed = await parseExpense(input.trim());

    if ('error' in parsed) {
      res.status(400).json({
        success: false,
        error: parsed.error,
      });
      return;
    }

    const expense = createExpense({
      amount: parsed.amount,
      currency: parsed.currency,
      category: parsed.category,
      description: parsed.description,
      merchant: parsed.merchant,
      original_input: input.trim(),
    });

    res.status(201).json({
      success: true,
      expense,
    });
  } catch (err) {
    console.error('Error creating expense:', err);
    res.status(500).json({
      success: false,
      error: 'Internal server error.',
    });
  }
});

router.get('/', (_req: Request, res: Response) => {
  try {
    const expenses = getAllExpenses();
    res.json({
      success: true,
      expenses,
    });
  } catch (err) {
    console.error('Error fetching expenses:', err);
    res.status(500).json({
      success: false,
      error: 'Internal server error.',
    });
  }
});

router.put('/:id', (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: 'Invalid expense ID.' });
      return;
    }

    const { amount, currency, category, description, merchant } = req.body;

    if (amount !== undefined && (typeof amount !== 'number' || amount <= 0)) {
      res.status(400).json({ success: false, error: 'Amount must be a positive number.' });
      return;
    }

    const updated = updateExpense(id, { amount, currency, category, description, merchant });

    if (!updated) {
      res.status(404).json({ success: false, error: 'Expense not found.' });
      return;
    }

    res.json({ success: true, expense: updated });
  } catch (err) {
    console.error('Error updating expense:', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

router.delete('/:id', (req: Request<{ id: string }>, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: 'Invalid expense ID.',
      });
      return;
    }

    const deleted = deleteExpense(id);

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'Expense not found.',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Expense deleted successfully.',
    });
  } catch (err) {
    console.error('Error deleting expense:', err);
    res.status(500).json({
      success: false,
      error: 'Internal server error.',
    });
  }
});

export default router;
