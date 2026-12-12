const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function buildSearchQuery(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.append(key, String(value).trim());
    }
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(payload.error || "Something went wrong. Please try again.", response.status);
  }
  return payload;
}

export const authApi = {
  register: (data) => apiRequest("/api/auth/register", { method: "POST", body: data }),
  login: (data) => apiRequest("/api/auth/login", { method: "POST", body: data }),
  me: (token) => apiRequest("/api/auth/me", { token }),
};

export const eventsApi = {
  list: (token) => apiRequest("/api/events", { token }),
  search: (filters, token) => apiRequest(`/api/events/search${buildSearchQuery(filters)}`, { token }),
  create: (data, token) => apiRequest("/api/events", { method: "POST", body: data, token }),
  update: (id, data, token) => apiRequest(`/api/events/${id}`, { method: "PUT", body: data, token }),
  remove: (id, token) => apiRequest(`/api/events/${id}`, { method: "DELETE", token }),
  addSeats: (id, seats, token) =>
    apiRequest(`/api/events/${id}/add-seats`, { method: "POST", body: { seats }, token }),
};

export const bookingsApi = {
  book: (eventId, tickets, token) =>
    apiRequest(`/api/events/${eventId}/book`, { method: "POST", body: { tickets }, token }),
  myBookings: (token) => apiRequest("/api/bookings/me", { token }),
  cancel: (bookingId, token) =>
    apiRequest(`/api/bookings/${bookingId}/cancel`, { method: "POST", token }),
};
