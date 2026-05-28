import { useEffect, useState, useMemo } from 'react'
import { useCategoryStore } from '@/stores/categoryStore'
import { Card, CardContent } from '@/components/atoms/Card'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Badge } from '@/components/atoms/Badge'
import { Modal } from '@/components/atoms/Modal'
import { PageSpinner } from '@/components/atoms/Spinner'
import { PageHeader } from '@/components/templates/PageHeader'
import { EmptyState } from '@/components/molecules/EmptyState'
import { SearchBar } from '@/components/molecules/SearchBar'
import { Alert } from '@/components/molecules/Alert'
import { LayoutGrid, Plus, Pencil, Trash2, X, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDate } from '@/utils/formatters'
import toast from 'react-hot-toast'

const PAGE_SIZE = 5

export function Categories() {
  const { categories, isLoading, fetchCategories, createCategory, updateCategory, deleteCategory } = useCategoryStore()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [showEdit, setShowEdit] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [editForm, setEditForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    setPage(1)
  }, [search])

  const filtered = useMemo(() =>
    categories.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(search.toLowerCase())
    ),
    [categories, search]
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleCreate = async () => {
    if (!form.name.trim()) {
      toast.error('Category name cannot be empty')
      return
    }
    setSaving(true)
    try {
      await createCategory(form)
      setShowCreate(false)
      setForm({ name: '', description: '' })
      toast.success('Category created')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create category')
    }
    setSaving(false)
  }

  const handleEdit = async (id: string) => {
    if (!editForm.name.trim()) {
      toast.error('Category name cannot be empty')
      return
    }
    setSaving(true)
    try {
      await updateCategory(id, editForm)
      setShowEdit(null)
      toast.success('Category updated')
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update category')
    }
    setSaving(false)
  }

  const handleToggleActive = async (id: string, current: boolean) => {
    try {
      await updateCategory(id, { isActive: !current })
      toast.success(`Category ${current ? 'disabled' : 'enabled'}`)
    } catch {
      toast.error('Failed to update category')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id)
      toast.success('Category deleted')
    } catch (err: any) {
      toast.error(err?.message || 'Cannot delete category linked to existing groups')
    }
  }

  const cancelEdit = () => setShowEdit(null)

  if (isLoading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        subtitle="Manage group categories and types"
        action={{ label: 'New Category', onClick: () => setShowCreate(true) }}
      />

      {categories.length > 0 && (
        <SearchBar value={search} onChange={setSearch} placeholder="Search categories..." />
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid className="h-8 w-8 text-gray-400" />}
          title={search ? 'No categories found' : 'No categories yet'}
          description={search ? 'Try a different search term' : 'Create your first category to organize groups'}
          action={!search ? { label: 'Create Category', onClick: () => setShowCreate(true) } : undefined}
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider text-xs">Name</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider text-xs">Description</th>
                  <th className="text-center px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider text-xs">Status</th>
                  <th className="text-center px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider text-xs">Groups</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider text-xs">Created</th>
                  <th className="text-right px-6 py-3 font-semibold text-gray-500 uppercase tracking-wider text-xs">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginated.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                    {showEdit === cat.id ? (
                      <>
                        <td className="px-6 py-3" colSpan={2}>
                          <div className="flex gap-2">
                            <Input
                              value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              placeholder="Category name"
                              className="max-w-xs"
                            />
                            <Input
                              value={editForm.description || ''}
                              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                              placeholder="Description"
                              className="max-w-sm"
                            />
                          </div>
                        </td>
                        <td className="px-6 py-3 text-center" colSpan={2} />
                        <td className="px-6 py-3" colSpan={2}>
                          <div className="flex justify-end gap-2">
                            <Button size="sm" onClick={() => handleEdit(cat.id)} isLoading={saving} leftIcon={<Check className="h-3 w-3" />}>
                              Save
                            </Button>
                            <Button size="sm" variant="ghost" onClick={cancelEdit} leftIcon={<X className="h-3 w-3" />}>
                              Cancel
                            </Button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-900">{cat.name}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                          {cat.description || <span className="italic text-gray-300">No description</span>}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={cat.isActive ? 'success' : 'warning'}>
                            {cat.isActive ? 'Active' : 'Disabled'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-gray-900 font-medium">{cat.groupCount}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {formatDate(cat.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => { setEditForm({ name: cat.name, description: cat.description || '' }); setShowEdit(cat.id) }}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleToggleActive(cat.id, cat.isActive)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                              title={cat.isActive ? 'Disable' : 'Enable'}
                            >
                              {cat.isActive ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => handleDelete(cat.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
              <p className="text-sm text-gray-500">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of{' '}
                <strong className="text-gray-700">{filtered.length}</strong> categories
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      p === page
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </Card>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New Category">
        <div className="space-y-4">
          <Alert variant="info">
            Category names must be unique and cannot be empty. Categories with linked groups cannot be deleted.
          </Alert>
          <Input
            label="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Travel, Food, Utilities"
          />
          <Input
            label="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief description of the category"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} isLoading={saving} leftIcon={<Plus className="h-4 w-4" />}>
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
