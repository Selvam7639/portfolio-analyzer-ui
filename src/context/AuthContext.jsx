import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const callbackSet = useRef(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (token && userData) {
      setUser(JSON.parse(userData))
      api.setAuthToken(token)
    }
    
    // Set up callback only once for when token expires
    if (!callbackSet.current) {
      api.setUnauthorizedCallback(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
        navigate('/login')
      })
      callbackSet.current = true
    }
    
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const response = await api.login(email, password)
    
    if (response.data.token) {
      const userData = {
        email: response.data.email,
        fullName: response.data.fullName,
        token: response.data.token
      }
      
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(userData))
      api.setAuthToken(response.data.token)
      setUser(userData)
      
      return response.data
    }
    
    throw new Error(response.data.message || 'Login failed')
  }

  const register = async (email, password, fullName) => {
    const response = await api.register(email, password, fullName)
    
    if (response.data.token) {
      const userData = {
        email: response.data.email,
        fullName: response.data.fullName,
        token: response.data.token
      }
      
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(userData))
      api.setAuthToken(response.data.token)
      setUser(userData)
      
      return response.data
    }
    
    throw new Error(response.data.message || 'Registration failed')
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    api.setAuthToken(null)
    setUser(null)
    navigate('/login')
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
