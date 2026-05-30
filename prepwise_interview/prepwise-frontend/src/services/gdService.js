import api from './api';

export const gdService = {
  async startGD(mode) {
    const response = await api.post(`/gd/start?mode=${mode}`);
    return response.data;
  },

  async studentSpeak(gdId, message, interrupted = false) {
    const response = await api.post(`/gd/${gdId}/speak?message=${encodeURIComponent(message)}&interrupted=${interrupted}`);
    return response.data;
  },

  async endGD(gdId) {
    const response = await api.post(`/gd/${gdId}/end`);
    return response.data;
  },

  async getGDStatus(gdId) {
    const response = await api.get(`/gd/${gdId}/status`);
    return response.data;
  }
};

