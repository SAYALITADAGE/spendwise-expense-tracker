import { useCallback, useEffect, useState } from 'react';
import { expensesApi } from './api/expensesApi.js';
import { SummaryCards } from './components/SummaryCards.jsx';
import { ExpenseForm } from './components/ExpenseForm.jsx';
import { ExpenseList } from './components/ExpenseList.jsx';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [budget, setBudget] = useState(5000);
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    month: 'all',
  });
  const [editingExpense, setEditingExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listData, summaryData] = await Promise.all([
        expensesApi.list(filters),
        expensesApi.summary(filters),
      ]);
      setExpenses(listData);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message || 'Could not reach API server');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (formData) => {
    if (editingExpense) {
      await expensesApi.update(editingExpense._id, formData);
      setEditingExpense(null);
    } else {
      await expensesApi.create(formData);
    }
    await loadData();
  };

  const handleClearFilters = () => {
    setFilters({ search: '', category: 'All', month: 'all' });
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await expensesApi.remove(expense._id);
      if (editingExpense?._id === expense._id) {
        setEditingExpense(null);
      }
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <header className="topbar">
        <div>
          <h1>SpendWise</h1>
          <p className="subtitle">Personal Expense &amp; Budget Tracker (MERN)</p>
        </div>
      </header>

      {error && <div className="error-box">{error}</div>}

      <SummaryCards summary={summary} budget={budget} onChangeBudget={setBudget} />

      <div className="main-grid">
        <ExpenseForm
          editingExpense={editingExpense}
          onSave={handleSave}
          onCancelEdit={() => setEditingExpense(null)}
        />

        <ExpenseList
          expenses={expenses}
          filters={filters}
          loading={loading}
          onFilterChange={(field, value) =>
            setFilters((prev) => ({ ...prev, [field]: value }))
          }
          onClearFilters={handleClearFilters}
          onEdit={setEditingExpense}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
