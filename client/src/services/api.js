import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const base = API_BASE || (typeof window !== 'undefined' ? window.location.origin : '');
      try {
        const { data } = await axios.post(`${base}/api/auth/refresh`, {}, { withCredentials: true });
        localStorage.setItem('accessToken', data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (refreshErr) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        if (typeof window !== 'undefined') window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  requestOTP: (mobile) => api.post('/api/auth/request-otp', { mobile }),
  verifyOTP: (mobile, otp) => api.post('/api/auth/verify-otp', { mobile, otp }),
  logout: () => api.post('/api/auth/logout'),
  getMe: () => api.get('/api/auth/me'),
};

export const usersAPI = {
  list: (params) => api.get('/api/users', { params }),
  get: (id) => api.get(`/api/users/${id}`),
  addOfficer: (body) => api.post('/api/users/officers', body),
  addBeneficiary: (body) => api.post('/api/users/beneficiaries', body),
  update: (id, body) => api.put(`/api/users/${id}`, body),
  delete: (id) => api.delete(`/api/users/${id}`),
};

export const loansAPI = {
  list: (params) => api.get('/api/loans', { params }),
  get: (id) => api.get(`/api/loans/${id}`),
  getBeneficiaryLoans: (beneficiaryId) =>
    api.get(beneficiaryId ? `/api/loans/beneficiary/${beneficiaryId}` : '/api/loans/beneficiary'),
  create: (body) => api.post('/api/loans', body),
  update: (id, body) => api.put(`/api/loans/${id}`, body),
  delete: (id) => api.delete(`/api/loans/${id}`),
};

export const submissionsAPI = {
  create: (formData) => api.post('/api/submissions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  my: () => api.get('/api/submissions/my'),
  officer: (params) => api.get('/api/submissions/officer', { params }),
  list: (params) => api.get('/api/submissions', { params }),
  get: (id) => api.get(`/api/submissions/${id}`),
  updateStatus: (id, officerStatus, officerRemarks) =>
    api.put(`/api/submissions/${id}/status`, { officerStatus, officerRemarks }),
  aiValidate: (body) => api.post('/api/submissions/ai/validate', body),
};

export const adminAPI = {
  stats: () => api.get('/api/admin/stats'),
  exportSubmissions: () => api.get('/api/admin/export/submissions', { responseType: 'blob' }),
};

export default api;
