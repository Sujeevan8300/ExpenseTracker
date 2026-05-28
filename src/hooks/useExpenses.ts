import { useExpenseStore } from '@/stores/expenseStore'
import toast from 'react-hot-toast'
import type { CreateExpensePayload } from '@/types'

export function useExpenses(groupId: string) {
  const store = useExpenseStore()

  const fetchExpenses = () => store.fetchExpenses(groupId)

  const handleAddExpense = async (expense: CreateExpensePayload) => {
    try {
      const result = await store.addExpense(expense)
      toast.success('Expense added successfully!')
      return result
    } catch {
      toast.error('Failed to add expense')
      throw new Error('Failed to add expense')
    }
  }

  const handleUpdateExpense = async (id: string, expense: Partial<CreateExpensePayload>) => {
    try {
      await store.updateExpense(id, expense)
      toast.success('Expense updated!')
    } catch {
      toast.error('Failed to update expense')
    }
  }

  const handleDeleteExpense = async (id: string) => {
    try {
      await store.deleteExpense(id)
      toast.success('Expense deleted')
    } catch {
      toast.error('Failed to delete expense')
    }
  }

  return {
    ...store,
    fetchExpenses,
    addExpense: handleAddExpense,
    updateExpense: handleUpdateExpense,
    deleteExpense: handleDeleteExpense,
  }
}
