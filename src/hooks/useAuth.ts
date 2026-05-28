import { useAuthStore } from '@/stores/authStore'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export function useAuth() {
  const { user, isAuthenticated, isLoading, login, register, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogin = async (credentials: Parameters<typeof login>[0]) => {
    try {
      await login(credentials)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch {
      toast.error('Invalid email or password')
    }
  }

  const handleRegister = async (credentials: Parameters<typeof register>[0]) => {
    try {
      await register(credentials)
      toast.success('Account created successfully!')
      navigate('/dashboard')
    } catch {
      toast.error('Registration failed. Please try again.')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('Logged out successfully')
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
  }
}
