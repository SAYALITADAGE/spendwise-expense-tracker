export function SummaryCards({ summary, budget, onChangeBudget }) {
  const total = summary?.totalAmount ?? 0;
  const count = summary?.count ?? 0;
  const topCategory = summary?.topCategory ?? 'None';
  const remaining = budget - total;
  const isOverBudget = remaining < 0;

  return (
    <section className="summary-section">
      <div className="kpi-grid">
        <div className="card kpi-card">
          <span className="kpi-label">Total Spent</span>
          <strong className="kpi-value">₹{total.toFixed(2)}</strong>
          <span className="kpi-sub">{count} expenses</span>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Monthly Budget</span>
          <div className="budget-input-row">
            <span>₹</span>
            <input
              type="number"
              className="budget-input"
              min="0"
              value={budget}
              onChange={(e) => onChangeBudget(Math.max(0, Number(e.target.value) || 0))}
              aria-label="Monthly budget limit"
            />
          </div>
          <span className={`kpi-sub ${isOverBudget ? 'text-danger' : 'text-success'}`}>
            {isOverBudget
              ? `Over budget by ₹${Math.abs(remaining).toFixed(2)}`
              : `₹${remaining.toFixed(2)} remaining`}
          </span>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Top Spending Category</span>
          <strong className="kpi-value">{topCategory}</strong>
          <span className="kpi-sub">Highest share in current view</span>
        </div>
      </div>

      {summary?.categories?.some((c) => c.total > 0) && (
        <div className="card breakdown-card">
          <h3>Spending by Category</h3>
          <div className="bar-list">
            {summary.categories
              .filter((c) => c.total > 0)
              .map((item) => {
                const pct = total > 0 ? Math.round((item.total / total) * 100) : 0;
                return (
                  <div key={item.category} className="bar-row">
                    <div className="bar-labels">
                      <span>{item.category}</span>
                      <span>
                        ₹{item.total.toFixed(2)} ({pct}%)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </section>
  );
}
