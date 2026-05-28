import api from './api'
import { mockService } from '@/mock/services'
import type { Expense, CreateExpensePayload } from '@/types'

const USE_MOCK = true

export const expenseService = {
  async getByGroup(groupId: string): Promise<Expense[]> {
    if (USE_MOCK) return mockService.getExpensesByGroup(groupId)
    const { data } = await api.get<Expense[]>(`/expenses/group/${groupId}`)
    return data
  },

  async getById(id: string): Promise<Expense> {
    const { data } = await api.get<Expense>(`/expenses/${id}`)
    return data
  },

  async create(expense: CreateExpensePayload): Promise<Expense> {
    if (USE_MOCK) return mockService.createExpense(expense)
    const { data } = await api.post<Expense>('/expenses', expense)
    return data
  },

  async update(id: string, expense: Partial<CreateExpensePayload>): Promise<Expense> {
    if (USE_MOCK) return mockService.updateExpense(id, expense)
    const { data } = await api.put<Expense>(`/expenses/${id}`, expense)
    return data
  },

  async delete(id: string): Promise<void> {
    if (USE_MOCK) return mockService.deleteExpense(id)
    await api.delete(`/expenses/${id}`)
  },
}
