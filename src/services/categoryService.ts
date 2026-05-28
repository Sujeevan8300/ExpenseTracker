import api from './api'
import { mockService } from '@/mock/services'
import type { GroupCategory, CreateCategoryPayload, UpdateCategoryPayload } from '@/types'

const USE_MOCK = true

export const categoryService = {
  async getAll(): Promise<GroupCategory[]> {
    if (USE_MOCK) return mockService.getAllCategories()
    const { data } = await api.get<GroupCategory[]>('/categories')
    return data
  },

  async getById(id: string): Promise<GroupCategory> {
    if (USE_MOCK) return mockService.getCategoryById(id)
    const { data } = await api.get<GroupCategory>(`/categories/${id}`)
    return data
  },

  async create(payload: CreateCategoryPayload): Promise<GroupCategory> {
    if (USE_MOCK) return mockService.createCategory(payload)
    const { data } = await api.post<GroupCategory>('/categories', payload)
    return data
  },

  async update(id: string, payload: UpdateCategoryPayload): Promise<GroupCategory> {
    if (USE_MOCK) return mockService.updateCategory(id, payload)
    const { data } = await api.put<GroupCategory>(`/categories/${id}`, payload)
    return data
  },

  async delete(id: string): Promise<void> {
    if (USE_MOCK) return mockService.deleteCategory(id)
    await api.delete(`/categories/${id}`)
  },
}
