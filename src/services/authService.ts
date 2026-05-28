import api from './api'
import { mockService } from '@/mock/services'
import type { AuthResponse, LoginCredentials, RegisterCredentials, User } from '@/types'

const USE_MOCK = true

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (USE_MOCK) return mockService.login(credentials)
    const { data } = await api.post<AuthResponse>('/auth/login', credentials)
    return data
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    if (USE_MOCK) return mockService.register(credentials)
    const { data } = await api.post<AuthResponse>('/auth/register', credentials)
    return data
  },

  async getProfile(): Promise<User> {
    if (USE_MOCK) return mockService.getProfile()
    const { data } = await api.get<User>('/auth/profile')
    return data
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    if (USE_MOCK) return mockService.updateProfile(updates)
    const { data } = await api.put<User>('/auth/profile', updates)
    return data
  },
}
