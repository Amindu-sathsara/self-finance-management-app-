import { Router } from 'express';
import { Transaction } from '../models/index.js';

export const summary = Router();

summary.get('/', async (_req, res) => {
  const items = await Transaction.find({ userId: res.locals.userId }).populate('categoryId', 'kind essential');
  let incomeCents = 0;
  let expenseCents = 0;
  let essentialExpenseCents = 0;

  for (const t of items) {
    const cat = t.categoryId as unknown as { kind?: string; essential?: boolean } | null;
    if (cat?.kind === 'INCOME') incomeCents += t.amountCents;
    else if (cat?.kind === 'EXPENSE') {
      expenseCents += t.amountCents;
      if (cat.essential) essentialExpenseCents += t.amountCents;
    }
  }

  res.json({
    income: incomeCents / 100,
    expense: expenseCents / 100,
    balance: (incomeCents - expenseCents) / 100,
    essentialExpense: essentialExpenseCents / 100,
  });
});