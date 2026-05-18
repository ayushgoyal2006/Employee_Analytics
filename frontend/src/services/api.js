import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://employee-analytics-2.onrender.com/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  signup: (data) => API.post('/auth/signup', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// Employee APIs
export const employeeAPI = {
  addEmployee: (data) => API.post('/employees', data),
  getAllEmployees: () => API.get('/employees'),
  getEmployeeById: (id) => API.get(`/employees/${id}`),
  searchEmployees: (params) => API.get('/employees/search', { params }),
  updateEmployee: (id, data) => API.put(`/employees/${id}`, data),
  deleteEmployee: (id) => API.delete(`/employees/${id}`),
};

// AI APIs
export const aiAPI = {
  getRecommendation: (employeeIds) => API.post('/ai/recommend', { employeeIds }),
  rankEmployees: () => API.get('/ai/rank'),
};

export default API;
