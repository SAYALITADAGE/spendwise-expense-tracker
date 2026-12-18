import { CATEGORIES } from '../api/expensesApi.js';

export function ExpenseList({
  expenses,
  filters,
  loading,
  onFilterChange,
  onClearFilters,
  onEdit,
  onDelete,
}) {
  const hasActiveFilters =
    filters.search.trim() !== '' || filters.category !== 'All' || filters.month !== 'all';

  return (
    <section className="card list-card">
      <div className="list-header">
        <h2>Expenses</h2>

        <div className="filters">
          <input
            type="search"
            className="input search-box"
            placeholder="Search title or notes..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />

          <select
            className="input"
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="month"
            className="input"
            value={filters.month === 'all' ? '' : filters.month}
            onChange={(e) => onFilterChange('month', e.target.value || 'all')}
            aria-label="Filter by month"
          />

          {hasActiveFilters && (
            <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
              Clear
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading expenses...</p>
      ) : expenses.length === 0 ? (
        <p className="muted">No expenses match your filters.</p>
      ) : (
        <div className="table-wrap">
          <table className="expense-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((item) => (
                <tr key={item._id}>
                  <td>{new Date(item.date).toLocaleDateString()}</td>
                  <td>
                    <strong>{item.title}</strong>
                    {item.notes && <div className="note-text">{item.notes}</div>}
                  </td>
                  <td>
                    <span className="category-pill">{item.category}</span>
                  </td>
                  <td className="amount-cell">₹{Number(item.amount).toFixed(2)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => onEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-link danger"
                        onClick={() => onDelete(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
