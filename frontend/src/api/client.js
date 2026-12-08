const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Core fetch wrapper that attaches JSON headers, Bearer token, and normalizes API errors.
async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data.message ||
      (Array.isArray(data.errors) ? data.errors.join(', ') : `Request failed (${response.status})`);
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function loginRequest(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials });
}

export function registerRequest(payload) {
  return request('/auth/register', { method: 'POST', body: payload });
}

export function fetchHubs() {
  return request('/hubs');
}

export function bookParcel(payload, token) {
  return request('/parcels', { method: 'POST', body: payload, token });
}

export function fetchMyParcels(token) {
  return request('/parcels/my', { token });
}

export function cancelParcelRequest(parcelId, token) {
  return request(`/parcels/${parcelId}/cancel`, { method: 'PATCH', token });
}

export function fetchAllParcels(token) {
  return request('/parcels', { token });
}

export function updateParcelStatusRequest(parcelId, status, token) {
  return request(`/parcels/${parcelId}/status`, {
    method: 'PATCH',
    body: { status },
    token,
  });
}

export function toggleHubRequest(hubId, token) {
  return request(`/hubs/${hubId}`, { method: 'PATCH', token });
}

export function fetchCustomers(token) {
  return request('/customers', { token });
}
