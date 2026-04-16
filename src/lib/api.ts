import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('eventify-auth');
      if (raw) {
        const parsed = JSON.parse(raw);
        const token = parsed?.state?.token;
        if (token) config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('eventify-auth');
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  },
);

// ── Auth ─────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ── Services ─────────────────────────────────────────────────────────────
export const servicesApi = {
  getAll: (params?: { category?: string; page?: number; limit?: number }) =>
    api.get('/services', { params }),
  getOne: (id: string) => api.get(`/services/${id}`),
  create: (data: any) => api.post('/services', data),
  update: (id: string, data: any) => api.put(`/services/${id}`, data),
  delete: (id: string) => api.delete(`/services/${id}`),
  updateAvailability: (id: string, dates: string[]) =>
    api.put(`/services/${id}/availability`, { dates }),
};

// ── Reservations ──────────────────────────────────────────────────────────
export const reservationsApi = {
  create: (data: any) => api.post('/reservations', data),
  getAll: (params?: { page?: number; limit?: number }) =>
    api.get('/reservations', { params }),
  getMyReservations: () => api.get('/reservations/my'),
  getOne: (id: string) => api.get(`/reservations/${id}`),
  updateStatus: (id: string, status: string, note?: string) =>
    api.patch(`/reservations/${id}/status`, { status, note }),
  approve: (id: string, approved: boolean, note?: string) =>
    api.patch(`/reservations/${id}/approve`, { approved, note }),
  validate: (id: string, approved: boolean, adminNote?: string) =>
    api.patch(`/reservations/${id}/validate`, { approved, adminNote }),
  cancel: (id: string, reason?: string) =>
    api.patch(`/reservations/${id}/cancel`, { reason }),
};

// ── Invoices ─────────────────────────────────────────────────────────────
export const invoicesApi = {
  getOne: (id: string) => api.get(`/invoices/${id}`),
  getMyInvoices: () => api.get('/invoices/my'),
  downloadPDF: (id: string) =>
    api.get(`/invoices/${id}/pdf`, { responseType: 'blob' }),
};

// ── Users ────────────────────────────────────────────────────────────────
export const usersApi = {
  getAll: (role?: string) => api.get('/users', { params: { role } }),
  getOne: (id: string) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  updateAvailability: (dates: string[]) => api.put('/users/availability', { dates }),
  getDJs: () => api.get('/users/djs'),
  getSingers: () => api.get('/users/singers'),
  deactivate: (id: string) => api.patch(`/users/${id}/deactivate`),
};

// ── Dashboard ─────────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getMonthlyRevenue: () => api.get('/dashboard/monthly-revenue'),
  getServicePopularity: () => api.get('/dashboard/service-popularity'),
  getRecentReservations: () => api.get('/dashboard/recent-reservations'),
};

// ── Upload ────────────────────────────────────────────────────────────────
export const uploadApi = {
  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const response = await api.post('/upload/image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    // La réponse du backend est { data: { url } }
    // On retourne la structure complète pour que le frontend puisse l'utiliser
    return response;
  },
};

// ── Commission ────────────────────────────────────────────────────────────
export const commissionApi = {
  getRates: () => api.get('/commission'),
  updateRates: (rates: Record<string, number>) => api.put('/commission', rates),
};