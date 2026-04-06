import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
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

// Auth Services
export const authService = {
  register: (userData) => api.post('/User/register', userData),
  login: (credentials) => api.post('/User/login', credentials),
  getProfile: () => api.get('/User/profile'),
  updateProfile: (data) => api.put('/User/updateProfile', data),
  uploadProfileImage: (formData) => api.post('/User/uploadProfileImage', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  changePassword: (data) => api.put('/User/change-password', data),
};

// Book Services
export const bookService = {
  getAllBooks: (params) => api.get('/Book/getAllBook', { params }),
  getBookById: (id) => api.get(`/Book/getBookById/${id}`),
  searchBooks: (params) => api.get('/Book/search', { params }),
  addBook: (formData) => api.post('/Book/addBook', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateBook: (id, formData) => api.put(`/Book/updateBookById/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteBook: (id) => api.delete(`/Book/deleteBookById/${id}`),
  uploadPDF: (id, formData) => api.post(`/Book/uploadPDF/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// Category Services
export const categoryService = {
  getAllCategories: (params) => api.get('/Category/GetAllCategories', { params }),
  getCategoryById: (id) => api.get(`/Category/GetCategoryById/${id}`),
  searchCategories: (query) => api.get(`/Category/search/${query}`),
  createCategory: (data) => api.post('/Category/createCategory', data),
  updateCategory: (id, data) => api.put(`/Category/UpdateCategoryById/${id}`, data),
  deleteCategory: (id) => api.delete(`/Category/DeleteCategory/${id}`),
};

// Borrow Services
export const borrowService = {
  getAllBorrows: (params) => api.get('/Borrow', { params }),
  getUserBorrows: (params) => api.get('/Borrow/user-borrows', { params }),
  issueBook: (data) => api.post('/Borrow', data),
  returnBook: (id, data) => api.put(`/Borrow/${id}/return`, data),
  renewBook: (id) => api.put(`/Borrow/${id}/renew`),
  getBorrowById: (id) => api.get(`/Borrow/${id}`),
  getOverdueBooks: (params) => api.get('/Borrow/overdue', { params }),
};

// Notification Services
export const notificationService = {
  getNotifications: (params) => api.get('/Notification', { params }),
  getUnreadNotifications: (params) => api.get('/Notification/unread', { params }),
  markAsRead: (id) => api.put(`/Notification/${id}/read`),
  markAllAsRead: () => api.put('/Notification/read-all'),
  deleteNotification: (id) => api.delete(`/Notification/${id}`),
};

// Gallery Services
export const galleryService = {
  getAllGalleries: (params) => api.get('/ImageGallery', { params }),
  getGalleryByCategory: (category, params) => api.get(`/ImageGallery/${category}`, { params }),
  uploadImages: (formData) => api.post('/ImageGallery', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteImage: (imageId) => api.delete(`/ImageGallery/images/${imageId}`),
  deleteCategory: (category) => api.delete(`/ImageGallery/category/${category}`),
};

// Admin/User Services
export const userService = {
  getAllUsers: (params) => api.get('/User/allUsers', { params }),
  getUserById: (id) => api.get(`/User/getUserById/${id}`),
  updateUserRole: (id, data) => api.put(`/User/updateRole/${id}`, data),
  toggleUserStatus: (id) => api.put(`/User/toggleStatus/${id}`),
  deleteUser: (id) => api.delete(`/User/deleteUser/${id}`),
};

// Admin Stats Services
export const statsService = {
  getBorrowStats: () => api.get('/Borrow/stats/overview'),
  getBookStats: () => api.get('/Book/stats/available'),
};

export default api;
