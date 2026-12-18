import api from './api';

export const candidateService = {
  // status is optional: APPLIED | SHORTLISTED | REJECTED
  async list(status) {
    const { data } = await api.get('/api/candidates', { params: status ? { status } : undefined });
    return data;
  },

  async get(id) {
    const { data } = await api.get(`/api/candidates/${encodeURIComponent(id)}`);
    return data;
  },

  // RECRUITER only. Status is not sent: the backend always starts at APPLIED.
  async create(payload) {
    const { data } = await api.post('/api/candidates', payload);
    return data;
  },

  // RECRUITER only. The backend validates the transition and answers 409 if it is not allowed.
  async updateStatus(id, status) {
    const { data } = await api.patch(`/api/candidates/${encodeURIComponent(id)}/status`, { status });
    return data;
  },

  // HR only. Returns { APPLIED, SHORTLISTED, REJECTED, TOTAL }.
  async summary() {
    const { data } = await api.get('/api/candidates/summary');
    return data;
  },
};
