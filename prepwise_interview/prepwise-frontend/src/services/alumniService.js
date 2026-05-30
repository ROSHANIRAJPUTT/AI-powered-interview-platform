import api from './api';

export const alumniService = {
  async getAlumniDirectory(page = 1, limit = 20, verifiedOnly = false) {
    // Build query string manually to ensure correct format
    let url = `/alumni?page=${page}&limit=${limit}`;
    if (verifiedOnly) {
      url += '&verified_only=true';
    }
    const response = await api.get(url);
    return response.data;
  },

  async getAlumniProfile(alumniId) {
    const response = await api.get(`/alumni/${alumniId}`);
    return response.data;
  },

  async requestMentorship(alumniId, message) {
    const response = await api.post(`/alumni/${alumniId}/mentorship`, {
      message
    });
    return response.data;
  },

  async getMentorshipRequests(userId) {
    const response = await api.get(`/alumni/mentorship-requests/${userId}`);
    return response.data;
  },

  async verifyAlumni(alumniId, verified) {
    const response = await api.post(`/alumni/${alumniId}/verify?verified=${verified}`, {});
    return response.data;
  },

  async submitAlumniProfile(profileData) {
    const response = await api.post('/alumni/profile', profileData);
    return response.data;
  },

  async getAlumniRequests(alumniId) {
    const response = await api.get('/alumni/requests');
    return response.data;
  },

  async acceptMentorshipRequest(requestId) {
    const response = await api.post('/alumni/requests/accept', {
      request_id: requestId
    });
    return response.data;
  },

  async rejectMentorshipRequest(requestId) {
    const response = await api.post('/alumni/requests/reject', {
      request_id: requestId
    });
    return response.data;
  },

  async getAlumniProfile(userId) {
    try {
      const response = await api.get(`/alumni/${userId}`);
      return response.data;
    } catch (error) {
      // Profile doesn't exist yet
      return null;
    }
  },

  async getPendingAlumni() {
    const response = await api.get('/alumni/pending/list');
    return response.data;
  }
};
