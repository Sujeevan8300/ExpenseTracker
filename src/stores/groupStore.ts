import { create } from 'zustand'
import type { Group, CreateGroupPayload } from '@/types'
import { groupService } from '@/services/groupService'

interface GroupState {
  groups: Group[]
  currentGroup: Group | null
  isLoading: boolean
  fetchGroups: () => Promise<void>
  fetchGroup: (id: string) => Promise<void>
  createGroup: (data: CreateGroupPayload) => Promise<Group>
  updateGroup: (id: string, data: Partial<CreateGroupPayload>) => Promise<Group>
  deleteGroup: (id: string) => Promise<void>
  addMember: (groupId: string, email: string) => Promise<void>
  removeMember: (groupId: string, userId: string) => Promise<void>
}

export const useGroupStore = create<GroupState>((set) => ({
  groups: [],
  currentGroup: null,
  isLoading: false,

  fetchGroups: async () => {
    set({ isLoading: true })
    try {
      const groups = await groupService.getAll()
      set({ groups, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  fetchGroup: async (id) => {
    set({ isLoading: true })
    try {
      const group = await groupService.getById(id)
      set({ currentGroup: group, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  createGroup: async (data) => {
    const group = await groupService.create(data)
    set((state) => ({ groups: [...state.groups, group] }))
    return group
  },

  updateGroup: async (id, data) => {
    const group = await groupService.update(id, data)
    set((state) => ({
      groups: state.groups.map((g) => (g.id === id ? group : g)),
      currentGroup: state.currentGroup?.id === id ? group : state.currentGroup,
    }))
    return group
  },

  deleteGroup: async (id) => {
    await groupService.delete(id)
    set((state) => ({
      groups: state.groups.filter((g) => g.id !== id),
      currentGroup: state.currentGroup?.id === id ? null : state.currentGroup,
    }))
  },

  addMember: async (groupId, email) => {
    await groupService.addMember(groupId, email)
    const group = await groupService.getById(groupId)
    set({ currentGroup: group })
  },

  removeMember: async (groupId, userId) => {
    await groupService.removeMember(groupId, userId)
    const group = await groupService.getById(groupId)
    set({ currentGroup: group })
  },
}))
