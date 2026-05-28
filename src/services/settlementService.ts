import api from './api'
import { mockService } from '@/mock/services'
import type { Balance, Settlement, SettlementTransaction, SettlementSummary } from '@/types'

const USE_MOCK = true

export const settlementService = {
  async getBalances(groupId: string): Promise<Balance[]> {
    if (USE_MOCK) return mockService.getBalances(groupId)
    const { data } = await api.get<Balance[]>(`/settlements/balances/${groupId}`)
    return data
  },

  async getOptimizedSettlements(groupId: string): Promise<Settlement[]> {
    if (USE_MOCK) return mockService.getOptimizedSettlements(groupId)
    const { data } = await api.get<Settlement[]>(`/settlements/optimize/${groupId}`)
    return data
  },

  async getHistory(groupId: string): Promise<SettlementTransaction[]> {
    if (USE_MOCK) return mockService.getSettlementHistory(groupId)
    const { data } = await api.get<SettlementTransaction[]>(`/settlements/history/${groupId}`)
    return data
  },

  async getSummary(groupId: string): Promise<SettlementSummary> {
    if (USE_MOCK) return mockService.getSettlementSummary(groupId)
    const { data } = await api.get<SettlementSummary>(`/settlements/summary/${groupId}`)
    return data
  },

  async settle(groupId: string, fromUserId: string, toUserId: string, amount: number): Promise<SettlementTransaction> {
    if (USE_MOCK) return mockService.settleDebt(groupId, fromUserId, toUserId, amount)
    const { data } = await api.post<SettlementTransaction>('/settlements', {
      groupId,
      fromUserId,
      toUserId,
      amount,
    })
    return data
  },

  async cancelSettlement(settlementId: string, cancelledBy: string): Promise<void> {
    if (USE_MOCK) return mockService.cancelSettlement(settlementId, cancelledBy)
    await api.post(`/settlements/${settlementId}/cancel`)
  },
}
