import api from './api';

// #region agent log
const logDebug = (location, message, data = {}) => {
  fetch('http://127.0.0.1:7242/ingest/2825e6f8-2a82-4769-8a9e-0f90bbf466e0', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location,
      message,
      data,
      timestamp: Date.now(),
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'C'
    })
  }).catch(() => {});
};
// #endregion

export const interviewService = {
  async startInterview(interviewType, mode, resumeData = null) {
    // #region agent log
    logDebug('interviewService.js:startInterview:entry', 'Starting interview', {
      interviewType,
      mode,
      hasResumeData: !!resumeData
    });
    // #endregion
    
    try {
      // Fix: baseURL is already /api, so use /interview/start not /api/interview/start
      const response = await api.post('/interview/start', {
        interview_type: interviewType,
        mode: mode,
        resume_data: resumeData
      });
      
      // #region agent log
      logDebug('interviewService.js:startInterview:success', 'Interview started', {
        interviewId: response.data?.interview_id,
        status: response.status
      });
      // #endregion
      
      return response.data;
    } catch (error) {
      // #region agent log
      logDebug('interviewService.js:startInterview:error', 'Interview start failed', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      // #endregion
      throw error;
    }
  },

  async submitAnswer(interviewId, answer, audioBlob = null, videoBlob = null) {
    const formData = new FormData();
    formData.append('answer', answer);

    if (audioBlob) {
      formData.append('audio', audioBlob, 'audio.webm');
    }

    if (videoBlob) {
      formData.append('video', videoBlob, 'video.webm');
    }

    // Fix: baseURL is already /api, so use /interview/... not /api/interview/...
    const response = await api.post(
      `/interview/${interviewId}/answer`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },

  async endInterview(interviewId) {
    const response = await api.post(
      `/interview/${interviewId}/end`
    );
    return response.data;
  },

  async getInterviewResults(interviewId) {
    const response = await api.get(
      `/interview/${interviewId}/results`
    );
    return response.data;
  },

  async getInterviewHistory(userId) {
    const response = await api.get(
      `/interview/history/${userId}`
    );
    return response.data;
  }

};
