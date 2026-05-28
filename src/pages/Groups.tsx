import { useEffect, useMemo, useState } from 'react'
import { useGroupStore } from '@/stores/groupStore'
import { useCategoryStore } from '@/stores/categoryStore'
import { GroupCard } from '@/components/organisms/GroupCard'
import { PageHeader } from '@/components/templates/PageHeader'
import { PageSpinner } from '@/components/atoms/Spinner'
import { EmptyState } from '@/components/molecules/EmptyState'
import { SearchBar } from '@/components/molecules/SearchBar'
import { Modal } from '@/components/atoms/Modal'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Alert } from '@/components/molecules/Alert'
import { Users, Plus, LayoutGrid, X, Search, Check, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { mockUsers } from '@/mock/data'
import toast from 'react-hot-toast'

const PAGE_SIZE = 6

export function Groups() {
  const { groups, isLoading, fetchGroups, createGroup, updateGroup, deleteGroup } = useGroupStore()
  const { categories, fetchCategories } = useCategoryStore()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', description: '', imageUrl: '', categoryId: '' })
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [memberSearch, setMemberSearch] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchGroups()
    fetchCategories()
  }, [])

  const filtered = useMemo(
    () => groups.filter((g) => g.name.toLowerCase().includes(search.toLowerCase())),
    [groups, search]
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => { setPage(1) }, [search])

  const availableUsers = mockUsers.filter((u) => u.email !== 'demo@expense-tracker.com')
  const filteredUsers = availableUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(memberSearch.toLowerCase())
  )

  const toggleMember = (userId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    )
  }

  const openCreate = () => {
    setEditingId(null)
    setForm({ name: '', description: '', imageUrl: '', categoryId: '' })
    setSelectedMembers([])
    setMemberSearch('')
    setShowModal(true)
  }

  const openEdit = (id: string) => {
    const group = groups.find((g) => g.id === id)
    if (!group) return
    setEditingId(id)
    setForm({ name: group.name, description: group.description || '', imageUrl: group.imageUrl || '', categoryId: group.categoryId })
    setSelectedMembers(group.members.filter((m) => m.userId !== group.adminId).map((m) => m.userId))
    setMemberSearch('')
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Group name is required'); return }
    if (!form.categoryId) { toast.error('Please select a category'); return }
    setSaving(true)
    try {
      if (editingId) {
        await updateGroup(editingId, {
          name: form.name,
          description: form.description,
          imageUrl: form.imageUrl || undefined,
          categoryId: form.categoryId,
        })
        toast.success('Group updated!')
      } else {
        await createGroup({
          name: form.name,
          description: form.description,
          imageUrl: form.imageUrl || undefined,
          categoryId: form.categoryId,
          memberIds: selectedMembers.length > 0 ? selectedMembers : undefined,
        })
        toast.success('Group created!')
      }
      setShowModal(false)
    } catch {
      toast.error(editingId ? 'Failed to update group' : 'Failed to create group')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" and all its data?`)) return
    try {
      await deleteGroup(id)
      toast.success('Group deleted')
    } catch {
      toast.error('Failed to delete group')
    }
  }

  if (isLoading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Groups"
        subtitle="Manage your expense groups"
        action={{ label: 'New Group', onClick: openCreate }}
      />

      {groups.length > 0 && (
        <SearchBar value={search} onChange={setSearch} placeholder="Search groups..." />
      )}

      {paginated.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8 text-gray-400" />}
          title={search ? 'No groups found' : 'No groups yet'}
          description={search ? 'Try a different search term' : 'Create your first group to start tracking shared expenses'}
          action={!search ? { label: 'Create Group', onClick: openCreate } : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginated.map((group) => (
              <div key={group.id} className="relative group/card">
                <GroupCard group={group} />
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); openEdit(group.id) }}
                    className="p-1.5 rounded-lg bg-white shadow-sm border border-gray-200 text-gray-400 hover:text-indigo-600 hover:border-indigo-200 transition-colors cursor-pointer"
                    title="Edit group"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(group.id, group.name) }}
                    className="p-1.5 rounded-lg bg-white shadow-sm border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                    title="Delete group"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`min-w-[36px] h-9 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    p === page
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? 'Edit Group' : 'Create New Group'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Group Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Trip to Goa"
          />
          <Input
            label="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief description of the group"
          />
          <div>
            <Input
              label="Group Image URL (optional)"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://example.com/image.jpg"
            />
            {form.imageUrl && (
              <div className="mt-2 flex items-center gap-2">
                <img
                  src={form.imageUrl}
                  alt="Preview"
                  className="h-10 w-10 rounded-lg object-cover border border-gray-200"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
                <button
                  onClick={() => setForm({ ...form, imageUrl: '' })}
                  className="text-xs text-red-500 hover:text-red-700 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">Select a category...</option>
              {categories.filter((c) => c.isActive).map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {!editingId && (
            <div className="border-t border-gray-100 pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Add Members <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <Alert variant="info" className="mb-3 text-xs">
                You can also add members later from the group page.
              </Alert>

              {selectedMembers.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {selectedMembers.map((id) => {
                    const u = mockUsers.find((m) => m.id === id)
                    if (!u) return null
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 rounded-full px-3 py-1 text-xs font-medium"
                      >
                        <Avatar name={u.name} avatarUrl={u.avatar} size="sm" className="h-4 w-4 text-[10px]" />
                        {u.name}
                        <button onClick={() => toggleMember(id)} className="hover:text-indigo-900 cursor-pointer">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    )
                  })}
                </div>
              )}

              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search users by name or email..."
                  className="block w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100">
                {filteredUsers.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">No users found</p>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelected = selectedMembers.includes(u.id)
                    return (
                      <button
                        key={u.id}
                        onClick={() => toggleMember(u.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-indigo-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <Avatar name={u.name} avatarUrl={u.avatar} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{u.name}</p>
                          <p className="text-xs text-gray-500 truncate">{u.email}</p>
                        </div>
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                          isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'
                        }`}>
                          {isSelected && <Check className="h-3 w-3 text-white" />}
                        </div>
                      </button>
                    )
                  })
                )}
              </div>
              {selectedMembers.length > 0 && (
                <p className="text-xs text-gray-500 mt-2">{selectedMembers.length} member{selectedMembers.length > 1 ? 's' : ''} selected</p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <Button variant="ghost" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} isLoading={saving} leftIcon={<Plus className="h-4 w-4" />}>
              {editingId ? 'Update' : 'Create'} Group
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
