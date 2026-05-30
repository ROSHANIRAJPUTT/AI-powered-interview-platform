import api from './api';

export const adminService = {
  async getStatistics() {
    const response = await api.get('/admin/statistics');
    return response.data;
  },

  async getAllStudents() {
    const response = await api.get('/admin/students');
    return response.data;
  },

  async getVerifiedAlumni() {
    const response = await api.get('/admin/alumni/verified');
    return response.data;
  },

  async getAllMentorshipRequests() {
    const response = await api.get('/admin/mentorship/all');
    return response.data;
  },

  async getInterviewAnalytics() {
    const response = await api.get('/admin/interviews/analytics');
    return response.data;
  },

  async blockAlumni(alumniId, blocked) {
    const response = await api.post(`/admin/alumni/${alumniId}/block`, { blocked });
    return response.data;
  },

  async blockStudent(studentId, blocked) {
    const response = await api.post(`/admin/students/${studentId}/block`, { blocked });
    return response.data;
  }
};

