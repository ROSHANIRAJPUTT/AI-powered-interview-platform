import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // ✅ ALWAYS relative → Vite proxy handles backend
  headers: {
    'Content-Type': 'application/json',
  },
});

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

// Attach JWT token if present
api.interceptors.request.use(
  (config) => {
    // #region agent log
    logDebug('api.js:interceptor:request', 'Request interceptor called', {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL
    });
    // #endregion
    
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // #region agent log
    logDebug('api.js:interceptor:request:complete', 'Request configured', {
      hasToken: !!token,
      finalURL: config.baseURL + config.url
    });
    // #endregion
    
    return config;
  },
  (error) => {
    // #region agent log
    logDebug('api.js:interceptor:request:error', 'Request interceptor error', {
      error: error.message
    });
    // #endregion
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    // #region agent log
    logDebug('api.js:interceptor:response:success', 'Response received', {
      url: response.config.url,
      status: response.status
    });
    // #endregion
    return response;
  },
  (error) => {
    // #region agent log
    logDebug('api.js:interceptor:response:error', 'Response error', {
      url: error.config?.url,
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText
    });
    // #endregion
    return Promise.reject(error);
  }
);

export default api;
