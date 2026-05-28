import { create } from 'zustand'
import type { GroupCategory, CreateCategoryPayload, UpdateCategoryPayload } from '@/types'
import { categoryService } from '@/services/categoryService'

interface CategoryState {
  categories: GroupCategory[]
  isLoading: boolean
  fetchCategories: () => Promise<void>
  createCategory: (payload: CreateCategoryPayload) => Promise<GroupCategory>
  updateCategory: (id: string, payload: UpdateCategoryPayload) => Promise<GroupCategory>
  deleteCategory: (id: string) => Promise<void>
}

export const useCategoryStore = create<CategoryState>((set) => ({
  categories: [],
  isLoading: false,

  fetchCategories: async () => {
    set({ isLoading: true })
    try {
      const categories = await categoryService.getAll()
      set({ categories, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  createCategory: async (payload) => {
    const cat = await categoryService.create(payload)
    set((state) => ({ categories: [...state.categories, cat] }))
    return cat
  },

  updateCategory: async (id, payload) => {
    const cat = await categoryService.update(id, payload)
    set((state) => ({
      categories: state.categories.map((c) => (c.id === id ? cat : c)),
    }))
    return cat
  },

  deleteCategory: async (id) => {
    await categoryService.delete(id)
    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id),
    }))
  },
}))
