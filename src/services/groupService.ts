import api from './api'
import { mockService } from '@/mock/services'
import type { Group, GroupMember, CreateGroupPayload } from '@/types'

const USE_MOCK = true

export const groupService = {
  async getAll(): Promise<Group[]> {
    if (USE_MOCK) return mockService.getAllGroups()
    const { data } = await api.get<Group[]>('/groups')
    return data
  },

  async getById(id: string): Promise<Group> {
    if (USE_MOCK) return mockService.getGroupById(id)
    const { data } = await api.get<Group>(`/groups/${id}`)
    return data
  },

  async create(group: CreateGroupPayload): Promise<Group> {
    if (USE_MOCK) return mockService.createGroup(group)
    const { data } = await api.post<Group>('/groups', group)
    return data
  },

  async update(id: string, group: Partial<CreateGroupPayload>): Promise<Group> {
    if (USE_MOCK) return mockService.updateGroup(id, group)
    const { data } = await api.put<Group>(`/groups/${id}`, group)
    return data
  },

  async delete(id: string): Promise<void> {
    if (USE_MOCK) return mockService.deleteGroup(id)
    await api.delete(`/groups/${id}`)
  },

  async addMember(groupId: string, emailOrId: string): Promise<GroupMember> {
    if (USE_MOCK) return mockService.addMember(groupId, emailOrId)
    const { data } = await api.post<GroupMember>(`/groups/${groupId}/members`, { email: emailOrId })
    return data
  },

  async removeMember(groupId: string, userId: string): Promise<void> {
    if (USE_MOCK) return mockService.removeMember(groupId, userId)
    await api.delete(`/groups/${groupId}/members/${userId}`)
  },
}
