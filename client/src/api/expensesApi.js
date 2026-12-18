const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Other'];

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok || !payload?.success) {
    throw new Error(payload?.error?.message || `Request failed (${res.status})`);
  }
  return payload.data;
}

function toQuery(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters.month && filters.month !== 'all') params.set('month', filters.month);
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const expensesApi = {
  list: (filters) => request(`/expenses${toQuery(filters)}`),
  summary: (filters) => request(`/expenses/summary${toQuery(filters)}`),
  create: (data) => request('/expenses', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
};
