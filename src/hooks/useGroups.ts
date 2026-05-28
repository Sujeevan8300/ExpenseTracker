import { useEffect } from 'react'
import { useGroupStore } from '@/stores/groupStore'
import type { CreateGroupPayload } from '@/types'
import toast from 'react-hot-toast'

export function useGroups() {
  const store = useGroupStore()

  useEffect(() => {
    store.fetchGroups()
  }, [])

  const handleCreateGroup = async (data: CreateGroupPayload) => {
    try {
      const group = await store.createGroup(data)
      toast.success('Group created successfully!')
      return group
    } catch {
      toast.error('Failed to create group')
      throw new Error('Failed to create group')
    }
  }

  return {
    ...store,
    createGroup: handleCreateGroup,
  }
}
