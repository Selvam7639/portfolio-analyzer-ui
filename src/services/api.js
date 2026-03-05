import axios from 'axios'

const API_BASE_URL = '/api'
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

let authToken = null
let onUnauthorized = null

const setAuthToken = (token) => {
  authToken = token
  if (token) {
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete axiosInstance.defaults.headers.common['Authorization']
  }
}

const setUnauthorizedCallback = (callback) => {
  onUnauthorized = callback
}

const token = localStorage.getItem('token')
if (token) setAuthToken(token)

// interceptor to catch expired/invalid tokens
axiosInstance.interceptors.response.use(
  response => response,
  error => {
    // Handle 401 (unauthorized) or 403 (forbidden - usually expired token)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.log('Token expired/unauthorized:', error.response.status, error.response.data)
      // token expired or unauthorized; clear state and redirect
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setAuthToken(null)
      
      // Call the callback if it exists (for React navigation)
      if (onUnauthorized) {
        console.log('Calling unauthorized callback')
        onUnauthorized()
      } else {
        // Fallback if callback not set
        console.log('No callback set, redirecting via window.location')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

const api = {
  setAuthToken,
  setUnauthorizedCallback,
  login: (email, password) => axios.post(`${API_BASE_URL}/auth/login`, { email, password }),
  register: (email, password, fullName) => axios.post(`${API_BASE_URL}/auth/register`, { email, password, fullName }),
  analyzePortfolio: (portfolioData) => axiosInstance.post('/portfolio/analyze', portfolioData),
  generateReport: (portfolioData) => axiosInstance.post('/portfolio/report', portfolioData),
  // Save a single holding (created individually)
  saveHolding: (holdingData) => axiosInstance.post('/holdings', holdingData),
  healthCheck: () => axios.get(`${API_BASE_URL}/portfolio/health`),
  savePortfolio: (portfolioData, aiAnalysis, quarterlyReport) => axiosInstance.post('/portfolios/save', { portfolioData, aiAnalysis, quarterlyReport }),
  // backend expects PATCH for updates (PUT caused 405 Method Not Supported)
  updatePortfolio: (id, data) => axiosInstance.patch(`/portfolios/${id}`, data),
  getAllPortfolios: () => axiosInstance.get('/portfolios'),
  getPortfolioById: (id) => axiosInstance.get(`/portfolios/${id}`),
  deletePortfolio: (id) => axiosInstance.delete(`/portfolios/${id}`),
  searchPortfolios: (clientName) => axiosInstance.get('/portfolios/search', { params: { clientName } })
}

export default api
