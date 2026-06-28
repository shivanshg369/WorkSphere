import api from './api';

export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const employeeService = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  getMyProfile: () => api.get('/employees/me'),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

export const departmentService = {
  getAll: (params) => api.get('/departments', { params }),
  getById: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
};

export const attendanceService = {
  checkIn: () => api.post('/attendance/check-in'),
  checkOut: () => api.put('/attendance/check-out'),
  getMyAttendance: (params) => api.get('/attendance/my', { params }),
  getAllAttendance: (params) => api.get('/attendance', { params }),
  getStats: (params) => api.get('/attendance/stats', { params }),
  getToday: () => api.get('/attendance/today'),
};

export const leaveService = {
  apply: (data) => api.post('/leaves', data),
  getMyLeaves: (params) => api.get('/leaves/my', { params }),
  getAll: (params) => api.get('/leaves', { params }),
  updateStatus: (id, data) => api.put(`/leaves/${id}`, data),
  delete: (id) => api.delete(`/leaves/${id}`),
};

export const payrollService = {
  generate: (data) => api.post('/payroll', data),
  getAll: (params) => api.get('/payroll', { params }),
  getMyPayroll: (params) => api.get('/payroll/my', { params }),
  update: (id, data) => api.put(`/payroll/${id}`, data),
  downloadPayslip: (id) => api.get(`/payroll/${id}/payslip`, { responseType: 'blob' }),
  delete: (id) => api.delete(`/payroll/${id}`),
};

export const announcementService = {
  getAll: (params) => api.get('/announcements', { params }),
  getById: (id) => api.get(`/announcements/${id}`),
  create: (data) => api.post('/announcements', data),
  update: (id, data) => api.put(`/announcements/${id}`, data),
  delete: (id) => api.delete(`/announcements/${id}`),
};

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getDepartmentDistribution: () => api.get('/dashboard/department-distribution'),
  getMonthlyJoinings: () => api.get('/dashboard/monthly-joinings'),
  getRecentActivities: () => api.get('/dashboard/recent-activities'),
  getEmployeeStats: () => api.get('/dashboard/employee-stats'),
};

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadAvatar: (formData) => api.put('/users/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteUser: (id) => api.delete(`/users/${id}`),
  resetPassword: (id, data) => api.put(`/users/${id}/reset-password`, data),
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
};
