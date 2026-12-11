const API_ROOT = '/api';

async function http(url, options = {}) {
  const res = await fetch(`${API_ROOT}${url}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const recipeApi = {
  list: (filters = {}) => {
    const qs = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'All') qs.append(k, v);
    });
    const str = qs.toString();
    return http(`/recipes${str ? `?${str}` : ''}`);
  },
  create: (body) => http('/recipes', { method: 'POST', body: JSON.stringify(body) }),
  addReview: (id, body) =>
    http(`/recipes/${id}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  remove: (id) => http(`/recipes/${id}`, { method: 'DELETE' })
};

export const groceryApi = {
  list: () => http('/grocery'),
  sync: (items, source) =>
    http('/grocery/sync', { method: 'POST', body: JSON.stringify({ items, source }) }),
  toggle: (id) => http(`/grocery/${id}`, { method: 'PATCH' }),
  remove: (id) => http(`/grocery/${id}`, { method: 'DELETE' }),
  clearChecked: () => http('/grocery/checked', { method: 'DELETE' })
};
