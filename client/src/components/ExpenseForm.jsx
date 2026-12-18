import { useEffect, useState } from 'react';
import { CATEGORIES } from '../api/expensesApi.js';

const todayString = () => new Date().toISOString().slice(0, 10);

export function ExpenseForm({ editingExpense, onSave, onCancelEdit }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(todayString());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setTitle(editingExpense.title || '');
      setAmount(String(editingExpense.amount ?? ''));
      setCategory(editingExpense.category || 'Other');
      setDate(new Date(editingExpense.date).toISOString().slice(0, 10));
      setNotes(editingExpense.notes || '');
    } else {
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(todayString());
      setNotes('');
    }
    setError('');
  }, [editingExpense]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError('Title must be at least 2 characters.');
      return;
    }
    const parsedAmount = Number(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        amount: parsedAmount,
        category,
        date,
        notes: notes.trim(),
      });
      if (!editingExpense) {
        setTitle('');
        setAmount('');
        setNotes('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2>{editingExpense ? 'Edit Expense' : 'Add Expense'}</h2>
      {error && <div className="error-box">{error}</div>}

      <label className="field">
        <span>Title *</span>
        <input
          type="text"
          className="input"
          placeholder="e.g., Grocery shopping"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>

      <div className="form-row">
        <label className="field">
          <span>Amount (₹) *</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="input"
            placeholder="250"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>Category</span>
          <select
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>Date *</span>
        <input
          type="date"
          className="input"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </label>

      <label className="field">
        <span>Notes</span>
        <input
          type="text"
          className="input"
          placeholder="Optional note..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>

      <div className="form-actions">
        {editingExpense && (
          <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : editingExpense ? 'Update Expense' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
