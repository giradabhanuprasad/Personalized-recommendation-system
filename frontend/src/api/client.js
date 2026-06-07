import axios from 'axios'
const BASE = '/api'
const axiosInstance = axios.create({ baseURL: BASE })

axiosInstance.interceptors.request.use(config => {
  const token = localStorage.getItem('nr_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const api = {
  login: (email, password) => axiosInstance.post(`/login`, { email, password }),
  register: (data) => axiosInstance.post(`/register`, data),
  getFeed: (userId) => axiosInstance.get(`/feed/${userId}`),
  interact: (userId, vendorId, action) => axiosInstance.post(`/interact`, { user_id: userId, vendor_id: vendorId, action }),
  search: (query, userId) => axiosInstance.get(`/search`, { params: { q: query, user_id: userId } }),
  getAnalytics: (userId) => axiosInstance.get(`/analytics/${userId}`),
  updateContext: (userId, lat, lng, location) => axiosInstance.post(`/context`, { user_id: userId, lat, lng, location }),
  getAdminUsers: () => axiosInstance.get(`/admin/users`),
  getAdminAnalytics: () => axiosInstance.get(`/admin/analytics`)
}
export const auth = {
  save: (token, user) => { localStorage.setItem('nr_token', token); localStorage.setItem('nr_user', JSON.stringify(user)); },
  getUser: () => { const u = localStorage.getItem('nr_user'); return u ? JSON.parse(u) : null; },
  getToken: () => localStorage.getItem('nr_token'),
  clear: () => { localStorage.removeItem('nr_token'); localStorage.removeItem('nr_user'); },
  isLoggedIn: () => !!localStorage.getItem('nr_token')
}
