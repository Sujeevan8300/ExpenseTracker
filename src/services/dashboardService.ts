import api from './api'
import { mockService } from '@/mock/services'
import type { DashboardStats, ReportData } from '@/types'

const USE_MOCK = true

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    if (USE_MOCK) return mockService.getDashboardStats()
    const { data } = await api.get<DashboardStats>('/dashboard/stats')
    return data
  },

  async getReports(): Promise<ReportData> {
    if (USE_MOCK) return mockService.getReports()
    const { data } = await api.get<ReportData>('/dashboard/reports')
    return data
  },
}
