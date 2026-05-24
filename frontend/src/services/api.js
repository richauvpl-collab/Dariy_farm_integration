import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost/dairy-farm-saas/backend/index.php?route=',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/muktifarm/admin/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => API.post('auth/login', data),
  me: () => API.get('auth/me')
};

export const dashboardAPI = {
  get: () => API.get('dashboard')
};

export const animalsAPI = {
  list: (params) => API.get('animals', { params }),
  get: (id) => API.get(`animals/${id}`),
  create: (data) => API.post('animals', data),
  update: (id, data) => API.put(`animals/${id}`, data),
  delete: (id) => API.delete(`animals/${id}`)
};

export const milkAPI = {
  list: (params) => API.get('milk', { params }),
  create: (data) => API.post('milk', data),
  update: (id, data) => API.put(`milk/${id}`, data),
  delete: (id) => API.delete(`milk/${id}`),
  stats: (params) => API.get('milk/stats', { params })
};

export const heatAPI = {
  list: (params) => API.get('heat', { params }),
  create: (data) => API.post('heat', data),
  update: (id, data) => API.put(`heat/${id}`, data),
  delete: (id) => API.delete(`heat/${id}`)
};

export const catalogueAPI = {
  list: (params) => API.get('catalogue', { params }),
  create: (data) => API.post('catalogue', data),
  update: (id, data) => API.put(`catalogue/${id}`, data),
  delete: (id) => API.delete(`catalogue/${id}`)
};

export const feedAPI = {
  list: (params) => API.get('feed', { params }),
  create: (data) => API.post('feed', data),
  update: (id, data) => API.put(`feed/${id}`, data),
  delete: (id) => API.delete(`feed/${id}`),
  inventory: () => API.get('feed/inventory'),
  addStock: (data) => API.post('feed/inventory', data)
};

export const vaccinationAPI = {
  list: (params) => API.get('vaccinations', { params }),
  create: (data) => API.post('vaccinations', data),
  update: (id, data) => API.put(`vaccinations/${id}`, data),
  delete: (id) => API.delete(`vaccinations/${id}`),
  upcoming: () => API.get('vaccinations/upcoming')
};

export const breedingAPI = {
  list: () => API.get('breeding'),
  create: (data) => API.post('breeding', data),
  update: (id, data) => API.put(`breeding/${id}`, data),
  delete: (id) => API.delete(`breeding/${id}`)
};

export const pregnancyAPI = {
  list: () => API.get('pregnancy'),
  create: (data) => API.post('pregnancy', data),
  update: (id, data) => API.put(`pregnancy/${id}`, data),
  delete: (id) => API.delete(`pregnancy/${id}`)
};

export const healthAPI = {
  list: (params) => API.get('health', { params }),
  create: (data) => API.post('health', data),
  update: (id, data) => API.put(`health/${id}`, data),
  delete: (id) => API.delete(`health/${id}`)
};

export const expensesAPI = {
  list: (params) => API.get('expenses', { params }),
  create: (data) => API.post('expenses', data),
  summary: (params) => API.get('expenses/summary', { params })
};

export const reportsAPI = {
  milk: (params) => API.get('reports/milk', { params }),
  expenses: (params) => API.get('reports/expenses', { params })
};

export const salesAPI = {
  list: (params) => API.get('sales', { params }),
  create: (data) => API.post('sales', data),
  update: (id, data) => API.put(`sales/${id}`, data),
  delete: (id) => API.delete(`sales/${id}`)
};

export const itemsAPI = {
  list: (params) => API.get('items', { params }),
  create: (data) => API.post('items', data),
  update: (id, data) => API.put(`items/${id}`, data),
  delete: (id) => API.delete(`items/${id}`)
};

export const employeesAPI = {
  list: () => API.get('employees'),
  create: (data) => API.post('employees', data)
};

export const notificationsAPI = {
  list: () => API.get('notifications'),
  markRead: (data) => API.post('notifications/read', data)
};

export default API;
