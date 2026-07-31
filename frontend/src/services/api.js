const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiConfig = {
  medicalKB: { baseUrl: `${API_BASE_URL}/medical-kb` },
  drugInteraction: { baseUrl: `${API_BASE_URL}/drugs` },
  anatomy3D: { baseUrl: `${API_BASE_URL}/anatomy` },
  voice: { baseUrl: `${API_BASE_URL}/voice` },
};

import { auth } from './firebaseConfig';

const request = async (url, options = {}, isRetry = false) => {
  const config = { headers: { 'Content-Type': 'application/json' }, ...options };
  
  if (auth.currentUser) {
    const token = await auth.currentUser.getIdToken();
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(url, config);
  
  if (!response.ok) {
    if (response.status === 401 && !isRetry && auth.currentUser) {
      try {
        await auth.currentUser.getIdToken(true); // force refresh
        return request(url, options, true); // retry
      } catch (refreshErr) {
        window.location.href = '/login';
        throw new Error('Session expired. Please log in again.');
      }
    }
    
    let detail = `API Error: ${response.status}`;
    try {
      const body = await response.json();
      if (body.detail) detail = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
    } catch {}
    throw new Error(detail);
  }
  
  return response.json();
};

export const api = {
  get: (endpoint) => request(`${API_BASE_URL}${endpoint}`),
  post: (endpoint, data) => request(`${API_BASE_URL}${endpoint}`, { method: 'POST', body: JSON.stringify(data) }),
  put: (endpoint, data) => request(`${API_BASE_URL}${endpoint}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint) => request(`${API_BASE_URL}${endpoint}`, { method: 'DELETE' }),
};

export { apiConfig };
export default api;
