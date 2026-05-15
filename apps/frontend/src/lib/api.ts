import axios from 'axios';
import Cookies from 'js-cookie';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = Cookies.get('gh_token') || (typeof window !== 'undefined' ? localStorage.getItem('gh_token') : null);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      const p = window.location.pathname;
      if (!p.includes('/auth') && !p.includes('/logistics/register') && !p.includes('/join')) {
        Cookies.remove('gh_token'); localStorage.removeItem('gh_token'); localStorage.removeItem('gh_user');
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (e: string, p: string) => apiClient.post('/auth/login', { email: e, password: p }).then(r => r.data),
  register: (data: any) => apiClient.post('/auth/register', data).then(r => r.data),
  me: () => apiClient.get('/auth/me').then(r => r.data),
};

export const dashboardApi = { get: () => apiClient.get('/dashboard').then(r => r.data) };

export const manufacturersApi = {
  getAll: (p?: any) => apiClient.get('/manufacturers', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/manufacturers/${id}`).then(r => r.data),
  getMyProfile: () => apiClient.get('/manufacturers/me').then(r => r.data),
  updateMyProfile: (data: any) => apiClient.patch('/manufacturers/me', data).then(r => r.data),
  getStatusCounts: () => apiClient.get('/manufacturers/status-counts').then(r => r.data),
  approve: (id: string) => apiClient.patch(`/manufacturers/${id}/approve`).then(r => r.data),
  reject: (id: string, reason?: string) => apiClient.patch(`/manufacturers/${id}/reject`, { reason }).then(r => r.data),
  create: (data: any) => apiClient.post('/manufacturers', data).then(r => r.data),
  update: (id: string, data: any) => apiClient.patch(`/manufacturers/${id}`, data).then(r => r.data),
};

export const enquiriesApi = {
  getAll: (p?: any) => apiClient.get('/enquiries', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/enquiries/${id}`).then(r => r.data),
  getStatusCounts: () => apiClient.get('/enquiries/status-counts').then(r => r.data),
  // STEP 1: Hero form - creates draft, returns {id, enquiryNumber, draft}
  createDraft: (data: any) => apiClient.post('/enquiries', data).then(r => r.data),
  // STEP 2: Full form - completes draft, runs matching
  complete: (id: string, data: any) => apiClient.patch(`/enquiries/${id}/complete`, data).then(r => r.data),
  // IndiaMART Style: Post RFQ as guest with lead capture
  postAsGuest: (id: string, data: any) => apiClient.post(`/enquiries/${id}/guest`, data).then(r => r.data),
  updateStatus: (id: string, status: string) => apiClient.patch(`/enquiries/${id}/status`, { status }).then(r => r.data),
};

export const industriesApi = {
  getSuggestedParents: (id: string) => apiClient.get(`/industries/${id}/suggested-parents`).then(r => r.data),
  getAll: () => apiClient.get('/industries').then(r => r.data),
  create: (name: string) => apiClient.post('/industries', { name }).then(r => r.data),
  update: (id: string, name: string) => apiClient.patch(`/industries/${id}`, { name }).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/industries/${id}`).then(r => r.data),
};

export const categoriesApi = {
  getAll: (industryId?: string) => apiClient.get('/categories', { params: { industryId } }).then(r => r.data),
  create: (data: any) => apiClient.post('/categories', data).then(r => r.data),
  update: (id: string, data: any) => apiClient.patch(`/categories/${id}`, data).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/categories/${id}`).then(r => r.data),
};

export const capabilitiesApi = {
  getAll: (categoryId?: string) => apiClient.get('/capabilities', { params: { categoryId } }).then(r => r.data),
  create: (data: any) => apiClient.post('/capabilities', data).then(r => r.data),
  update: (id: string, data: any) => apiClient.patch(`/capabilities/${id}`, data).then(r => r.data),
  remove: (id: string) => apiClient.delete(`/capabilities/${id}`).then(r => r.data),
};

export const notificationsApi = {
  getAll: () => apiClient.get('/notifications').then(r => r.data),
  getUnreadCount: () => apiClient.get('/notifications/unread-count').then(r => r.data),
  markRead: (id: string) => apiClient.patch(`/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => apiClient.patch('/notifications/read-all').then(r => r.data),
};

export const usersApi = {
  updateProfile: (data: any) => apiClient.patch('/users/me/profile', data).then(r => r.data),
  updatePassword: (data: any) => apiClient.patch('/users/me/password', data).then(r => r.data),
};

export const quotesApi = {
  getAll: (p?: any) => apiClient.get('/quotes', { params: p }).then(r => r.data),
  getMine: (p?: any) => apiClient.get('/quotes/my', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/quotes/${id}`).then(r => r.data),
  create: (data: any) => apiClient.post('/quotes', data).then(r => r.data),
  updateStatus: (id: string, status: string) => apiClient.patch(`/quotes/${id}/status`, { status }).then(r => r.data),
};

export const messagesApi = {
  getConversations: () => apiClient.get('/messages/conversations').then(r => r.data),
  getConversation: (id: string) => apiClient.get(`/messages/conversations/${id}`).then(r => r.data),
  createConversation: (data: any) => apiClient.post('/messages/conversations', data).then(r => r.data),
  getMessages: (convId: string) => apiClient.get(`/messages/conversations/${convId}/messages`).then(r => r.data),
  sendMessage: (convId: string, content: string, type?: string, metadata?: any) => 
    apiClient.post(`/messages/conversations/${convId}/messages`, { content, type, metadata }).then(r => r.data),
  handleAction: (convId: string, action: string, data?: any) => 
    apiClient.post(`/messages/conversations/${convId}/action`, { action, data }).then(r => r.data),
};

export const ticketsApi = {
  getAll: (p?: any) => apiClient.get('/tickets', { params: p }).then(r => r.data),
  getOne: (id: string) => apiClient.get(`/tickets/${id}`).then(r => r.data),
  create: (data: any) => apiClient.post('/tickets', data).then(r => r.data),
  updateStatus: (id: string, status: string) => apiClient.patch(`/tickets/${id}/status`, { status }).then(r => r.data),
  respond: (id: string, message: string) => apiClient.post(`/tickets/${id}/respond`, { message }).then(r => r.data),
  addResponse: (id: string, message: string, isAdmin = false) => apiClient.post(`/tickets/${id}/respond`, { message, isAdmin }).then(r => r.data),
};

export const shipmentsApi = {
  getAll: () => apiClient.get('/shipments').then(r => r.data),
  getOne: (id: string) => apiClient.get(`/shipments/${id}`).then(r => r.data),
  create: (data: any) => apiClient.post('/shipments', data).then(r => r.data),
  createTransportQuote: (shipmentId: string, data: any) => apiClient.post(`/shipments/${shipmentId}/quotes`, data).then(r => r.data),
  updateStatus: (shipmentId: string, data: any) => apiClient.patch(`/shipments/${shipmentId}/status`, data).then(r => r.data),
  bookQuote: (shipmentId: string, quoteId: string) => apiClient.patch(`/shipments/${shipmentId}/book/${quoteId}`).then(r => r.data),
  getTracking: (shipmentId: string) => apiClient.get(`/logistics/shipments/${shipmentId}/tracking`).then(r => r.data),
};

export const auditLogsApi = {
  getAll: (p?: any) => apiClient.get('/audit-logs', { params: p }).then(r => r.data),
};

export const buyerProfileApi = {
  getProfile: () => apiClient.get('/buyer-profile').then(r => r.data),
  updateProfile: (data: any) => apiClient.patch('/buyer-profile', data).then(r => r.data),
  getNotifSettings: () => apiClient.get('/buyer-profile/notification-settings').then(r => r.data),
  updateNotifSettings: (data: any) => apiClient.patch('/buyer-profile/notification-settings', data).then(r => r.data),
};

export const adminUsersApi = {
  getAll: (p?: any) => apiClient.get('/users', { params: p }).then(r => r.data),
  updateRole: (id: string, role: string) => apiClient.patch(`/users/${id}/role`, { role }).then(r => r.data),
  toggleActive: (id: string, isActive: boolean) => apiClient.patch(`/users/${id}/status`, { isActive }).then(r => r.data),
};


export const supplierApi = {
  dashboard: () => apiClient.get('/supplier/dashboard').then(r => r.data),
  enquiries: (page = 1) => apiClient.get(`/supplier/enquiries?page=${page}`).then(r => r.data),
  submitQuote: (enquiryId: string, data: any) => apiClient.post(`/supplier/quotes/${enquiryId}`, data).then(r => r.data),
  quotes: (page = 1) => apiClient.get(`/supplier/quotes?page=${page}`).then(r => r.data),
  updateProfile: (data: any) => apiClient.patch('/supplier/profile', data).then(r => r.data),
};

export const logisticsApi = {
  dashboard: () => apiClient.get('/logistics/dashboard').then(r => r.data),
  availableShipments: (page = 1) => apiClient.get(`/logistics/shipments/available?page=${page}`).then(r => r.data),
  myShipments: (page = 1) => apiClient.get(`/logistics/shipments/mine?page=${page}`).then(r => r.data),
  submitQuote: (shipmentId: string, data: any) => apiClient.post(`/logistics/shipments/${shipmentId}/quote`, data).then(r => r.data),
  updateTracking: (shipmentId: string, data: any) => apiClient.post(`/logistics/shipments/${shipmentId}/tracking`, data).then(r => r.data),
  getTracking: (shipmentId: string) => apiClient.get(`/logistics/shipments/${shipmentId}/tracking`).then(r => r.data),
  getServiceAreas: () => apiClient.get('/logistics/service-areas').then(r => r.data),
  getVehicleTypes: () => apiClient.get('/logistics/vehicle-types').then(r => r.data),
  getVehicleCapacities: () => apiClient.get('/logistics/vehicle-capacities').then(r => r.data),
  register: (data: any) => apiClient.post('/logistics/register', data).then(r => r.data),
  updateProfile: (data: any) => apiClient.patch('/logistics/profile', data).then(r => r.data),
  getOnboardingProgress: () => apiClient.get('/logistics/onboarding/progress').then(r => r.data),
  updateOnboardingStep: (step: number, data: any) => apiClient.patch(`/logistics/onboarding/step-${step}`, data).then(r => r.data),
  submitOnboarding: () => apiClient.post('/logistics/onboarding/submit').then(r => r.data),
};


export const adminApi = {
  getLogistics: () => apiClient.get('/logistics-admin').then(r => r.data),
  approveLogistics: (id: string, approved: boolean, reason?: string) => 
    apiClient.patch(`/logistics-admin/${id}/status`, { approved, reason }).then(r => r.data),
};

export const systemApi = {
  getHealth: () => apiClient.get('/system/health').then(r => r.data),
};

export const analyticsApi = {
  getCategoryPerformance: (filter: string = '30d') => apiClient.get(`/admin/analytics/category-performance?filter=${filter}`).then(r => r.data),
  getPlatformStats: (filter: string = '30d') => apiClient.get(`/admin/analytics/platform-stats?filter=${filter}`).then(r => r.data),
};

export const salesAssignmentApi = {
  create: (data: any) => apiClient.post('/admin/sales-assignments', data).then(r => r.data),
  findAll: () => apiClient.get('/admin/sales-assignments').then(r => r.data),
  updateStatus: (id: string, status: string) => apiClient.patch(`/admin/sales-assignments/${id}/status`, { status }).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/admin/sales-assignments/${id}`).then(r => r.data),
};

export const searchApi = {
  search: (q: string, location?: string) =>
    apiClient.get('/search', { params: { q, location } }).then(r => r.data),
  getSuggestions: (q: string) =>
    apiClient.get('/search/suggestions', { params: { q } }).then(r => r.data),
};
