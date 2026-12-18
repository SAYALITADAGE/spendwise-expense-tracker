import mongoose from 'mongoose';
import { Expense, EXPENSE_CATEGORIES } from '../models/Expense.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Escapes special regex characters from search input.
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a MongoDB filter object from optional query parameters: category, month (YYYY-MM), search.
 */
function buildExpenseFilter(query) {
  const filter = {};

  if (query.category && query.category !== 'All') {
    if (!EXPENSE_CATEGORIES.includes(query.category)) {
      throw new AppError(`Invalid category. Allowed: ${EXPENSE_CATEGORIES.join(', ')}`, 400);
    }
    filter.category = query.category;
  }

  if (query.month && query.month !== 'all') {
    const match = /^(\d{4})-(\d{2})$/.exec(query.month);
    if (!match) {
      throw new AppError('Month filter must use YYYY-MM format', 400);
    }
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    const start = new Date(Date.UTC(year, monthIndex, 1));
    const end = new Date(Date.UTC(year, monthIndex + 1, 1));
    filter.date = { $gte: start, $lt: end };
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: regex }, { notes: regex }];
  }

  return filter;
}

/**
 * GET /api/expenses
 */
export async function listExpenses(req, res, next) {
  try {
    const filter = buildExpenseFilter(req.query);
    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();
    res.json({ success: true, data: expenses });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/expenses/summary
 * Returns total amount, count, and category-wise breakdown for the current filter.
 */
export async function getExpenseSummary(req, res, next) {
  try {
    const filter = buildExpenseFilter(req.query);
    const expenses = await Expense.find(filter).lean();

    const byCategory = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, 0]));
    let totalAmount = 0;

    for (const item of expenses) {
      const amount = Number(item.amount) || 0;
      totalAmount += amount;
      byCategory[item.category] = (byCategory[item.category] || 0) + amount;
    }

    const categories = Object.entries(byCategory)
      .map(([category, total]) => ({
        category,
        total: Math.round(total * 100) / 100,
      }))
      .sort((a, b) => b.total - a.total);

    res.json({
      success: true,
      data: {
        totalAmount: Math.round(totalAmount * 100) / 100,
        count: expenses.length,
        topCategory: categories[0]?.total > 0 ? categories[0].category : 'None',
        categories,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/expenses
 */
export async function createExpense(req, res, next) {
  try {
    const { title, amount, category, date, notes } = req.body;

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Invalid date format', 400);
    }

    const expense = await Expense.create({
      title,
      amount: Number(amount),
      category: category || 'Other',
      date: parsedDate,
      notes: notes || '',
    });

    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/expenses/:id
 */
export async function updateExpense(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw new AppError('Invalid expense ID format', 400);
    }

    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      throw new AppError('Expense not found', 404);
    }

    const { title, amount, category, date, notes } = req.body;
    if (title !== undefined) expense.title = title;
    if (amount !== undefined) expense.amount = Number(amount);
    if (category !== undefined) {
      if (category === null || (typeof category === 'string' && category.trim() === '')) {
        throw new AppError('Category is required', 400);
      }
      expense.category = category;
    }
    if (notes !== undefined) expense.notes = notes;
    if (date !== undefined) {
      if (date === null) {
        throw new AppError('Invalid date format', 400);
      }
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new AppError('Invalid date format', 400);
      }
      expense.date = parsedDate;
    }

    await expense.save();
    res.json({ success: true, data: expense });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/expenses/:id
 */
export async function deleteExpense(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      throw new AppError('Invalid expense ID format', 400);
    }

    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new AppError('Expense not found', 404);
    }

    res.json({ success: true, data: { deletedId: deleted._id } });
  } catch (err) {
    next(err);
  }
}
