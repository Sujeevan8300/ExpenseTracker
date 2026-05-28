import { create } from 'zustand'
import type { Expense, CreateExpensePayload } from '@/types'
import { expenseService } from '@/services/expenseService'

interface ExpenseState {
  expenses: Expense[]
  isLoading: boolean
  fetchExpenses: (groupId: string) => Promise<void>
  addExpense: (expense: CreateExpensePayload) => Promise<Expense>
  updateExpense: (id: string, expense: Partial<CreateExpensePayload>) => Promise<void>
  deleteExpense: (id: string) => Promise<void>
}

export const useExpenseStore = create<ExpenseState>((set) => ({
  expenses: [],
  isLoading: false,

  fetchExpenses: async (groupId) => {
    set({ isLoading: true })
    try {
      const expenses = await expenseService.getByGroup(groupId)
      set({ expenses, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  addExpense: async (expense) => {
    const newExpense = await expenseService.create(expense)
    set((state) => ({ expenses: [newExpense, ...state.expenses] }))
    return newExpense
  },

  updateExpense: async (id, expense) => {
    const updated = await expenseService.update(id, expense)
    set((state) => ({
      expenses: state.expenses.map((e) => (e.id === id ? updated : e)),
    }))
  },

  deleteExpense: async (id) => {
    await expenseService.delete(id)
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== id),
    }))
  },
}))
