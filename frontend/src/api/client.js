const TOKEN_KEY = 'gymAuthToken';
const USER_KEY = 'gymAuthUser';

export function getSavedAuth() {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(sessionStorage.getItem(USER_KEY) || 'null');
    return token && user ? { token, user } : null;
  } catch {
    return null;
  }
}

export function saveAuth(token, user) {
  try {
    if (token && user) {
      sessionStorage.setItem(TOKEN_KEY, token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request(path, opts = {}) {
  const saved = getSavedAuth();
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (saved?.token) headers.Authorization = `Bearer ${saved.token}`;
  const res = await fetch(path, { ...opts, headers });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  bootstrap: () => request('/api/public/bootstrap'),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/api/auth/me'),
  dashboardState: () => request('/api/dashboard/state'),
  submitLead: (body) => request('/api/public/leads', { method: 'POST', body: JSON.stringify(body) }),

  // Offers & live featured content (OWNER / TRAINER)
  createOffer: (body) => request('/api/offers', { method: 'POST', body: JSON.stringify(body) }),
  updateOffer: (id, body) => request(`/api/offers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteOffer: (id) => request(`/api/offers/${id}`, { method: 'DELETE' }),
  updateFeaturedContent: (body) => request('/api/content/featured', { method: 'PUT', body: JSON.stringify(body) }),

  // Trainer & operations
  updateAvailability: (body) => request('/api/trainer/availability', { method: 'PUT', body: JSON.stringify(body) }),
  sendMessage: (body) => request('/api/messages', { method: 'POST', body: JSON.stringify(body) }),
  replyMessage: (id, reply) => request(`/api/messages/${id}/reply`, { method: 'PUT', body: JSON.stringify({ reply }) }),
  resolveMessage: (id) => request(`/api/messages/${id}/resolve`, { method: 'PUT' }),
  markLeadDone: (id) => request(`/api/leads/${id}/done`, { method: 'PUT' }),
  deleteLead: (id) => request(`/api/leads/${id}`, { method: 'DELETE' }),
  submitUpiPayment: (body) => request('/api/client/payments/upi', { method: 'POST', body: JSON.stringify(body) }),

  // Owner endpoints
  updateEmergency: (body) => request('/api/owner/emergency', { method: 'PUT', body: JSON.stringify(body) }),
  updateGymInfo: (body) => request('/api/owner/gym-info', { method: 'PUT', body: JSON.stringify(body) }),
  updateOwnerProfile: (body) => request('/api/owner/profile', { method: 'PUT', body: JSON.stringify(body) }),
  updateUpi: (body) => request('/api/owner/upi', { method: 'PUT', body: JSON.stringify(body) }),
  savePlansBundle: (body) => request('/api/owner/plans-bundle', { method: 'PUT', body: JSON.stringify(body) }),
  addMember: (body) => request('/api/owner/members', { method: 'POST', body: JSON.stringify(body) }),
  deleteMember: (id) => request(`/api/owner/members/${id}`, { method: 'DELETE' }),
  collectPayment: (body) => request('/api/owner/payments/collect', { method: 'POST', body: JSON.stringify(body) }),
  approvePayment: (id) => request(`/api/owner/payments/${id}/approve`, { method: 'PUT' }),
  rejectPayment: (id) => request(`/api/owner/payments/${id}/reject`, { method: 'PUT' }),
  addTrainer: (body) => request('/api/owner/trainers', { method: 'POST', body: JSON.stringify(body) }),
  updateTrainer: (id, body) => request(`/api/owner/trainers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTrainer: (id) => request(`/api/owner/trainers/${id}`, { method: 'DELETE' }),
  addBatch: (body) => request('/api/owner/batches', { method: 'POST', body: JSON.stringify(body) }),
  updateBatch: (id, body) => request(`/api/owner/batches/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteBatch: (id) => request(`/api/owner/batches/${id}`, { method: 'DELETE' }),
  addGallery: (body) => request('/api/owner/gallery', { method: 'POST', body: JSON.stringify(body) }),
  deleteGallery: (id) => request(`/api/owner/gallery/${id}`, { method: 'DELETE' }),
  addStory: (body) => request('/api/owner/stories', { method: 'POST', body: JSON.stringify(body) }),
  deleteStory: (id) => request(`/api/owner/stories/${id}`, { method: 'DELETE' }),

  // Admin endpoints
  updateSystem: (body) => request('/api/admin/system', { method: 'PUT', body: JSON.stringify(body) }),
  resetPins: (body) => request('/api/admin/pins', { method: 'PUT', body: JSON.stringify(body) }),
  backup: () => request('/api/admin/backup'),
  cleanup: (kind) => request(`/api/admin/cleanup/${kind}`, { method: 'DELETE' }),

  // Razorpay & manual UPI checkout endpoints
  createRazorpayOrder: (body) => request('/api/public/razorpay/order', { method: 'POST', body: JSON.stringify(body) }),
  verifyRazorpayOrder: (body) => request('/api/public/razorpay/verify', { method: 'POST', body: JSON.stringify(body) }),
  failRazorpayOrder: (body) => request('/api/public/razorpay/fail', { method: 'POST', body: JSON.stringify(body) }),
  submitManualUpi: (body) => request('/api/public/payments/manual-upi', { method: 'POST', body: JSON.stringify(body) }),
};
