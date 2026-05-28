import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/atoms/Card'
import { Button } from '@/components/atoms/Button'
import { Modal } from '@/components/atoms/Modal'
import { Input } from '@/components/atoms/Input'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { PageSpinner } from '@/components/atoms/Spinner'
import { PageHeader } from '@/components/templates/PageHeader'
import { SearchBar } from '@/components/molecules/SearchBar'
import { EmptyState } from '@/components/molecules/EmptyState'
import { useGroupStore } from '@/stores/groupStore'
import { useExpenses } from '@/hooks/useExpenses'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { useAuthStore } from '@/stores/authStore'
import { SPLIT_TYPES } from '@/utils/constants'
import { Receipt, Filter, Plus, Trash2, Pencil, ChevronDown, ChevronRight, X } from 'lucide-react'
import type { Expense, CreateExpensePayload, SplitType, GroupMember } from '@/types'
import toast from 'react-hot-toast'

interface ExpenseForm {
  description: string
  amount: string
  payerId: string
  splitType: SplitType
  expenseDate: string
  selectedMemberIds: string[]
  shares: { userId: string; value: string }[]
}

interface Filters {
  userId: string
  splitType: string
  dateFrom: string
  dateTo: string
}

const defaultForm = (userId?: string, members?: GroupMember[]): ExpenseForm => ({
  description: '',
  amount: '',
  payerId: userId || '',
  splitType: 'EQUAL',
  expenseDate: new Date().toISOString().slice(0, 10),
  selectedMemberIds: members?.map((m) => m.userId) || [],
  shares: [],
})

function sharesFromMembers(form: ExpenseForm, members: GroupMember[]): ExpenseForm {
  return {
    ...form,
    selectedMemberIds: members.map((m) => m.userId),
    shares: members.map((m) => ({ userId: m.userId, value: '' })),
  }
}

export function Expenses() {
  const { groups, fetchGroups } = useGroupStore()
  const [selectedGroupId, setSelectedGroupId] = useState<string>('')
  const { expenses, isLoading, fetchExpenses, addExpense, updateExpense, deleteExpense } = useExpenses(selectedGroupId)
  const { user } = useAuthStore()
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>({ userId: '', splitType: '', dateFrom: '', dateTo: '' })
  const [showFilters, setShowFilters] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [saving, setSaving] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [form, setForm] = useState<ExpenseForm>(defaultForm(user?.id))

  useEffect(() => {
    fetchGroups()
  }, [])

  useEffect(() => {
    if (selectedGroupId) fetchExpenses()
  }, [selectedGroupId])

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || null
  const members = selectedGroup?.members || []

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (search && !e.description.toLowerCase().includes(search.toLowerCase())) return false
      if (filters.userId && e.payerId !== filters.userId) return false
      if (filters.splitType && e.splitType !== filters.splitType) return false
      const d = e.expenseDate || e.createdAt.slice(0, 10)
      if (filters.dateFrom && d < filters.dateFrom) return false
      if (filters.dateTo && d > filters.dateTo) return false
      return true
    })
  }, [expenses, search, filters])

  const validateSplit = (form: ExpenseForm): string | null => {
    const amount = parseFloat(form.amount)
    if (!amount || amount <= 0) return 'Amount must be greater than 0'
    if (form.selectedMemberIds.length === 0) return 'Select at least one member'
    if (!form.selectedMemberIds.includes(form.payerId)) return 'Payer must be included in the split'

    if (form.splitType === 'EXACT') {
      const total = form.shares.reduce((s, sh) => s + (parseFloat(sh.value) || 0), 0)
      if (Math.abs(total - amount) > 0.01) return `Share total (${formatCurrency(total)}) must equal amount (${formatCurrency(amount)})`
    }
    if (form.splitType === 'PERCENTAGE') {
      const total = form.shares.reduce((s, sh) => s + (parseFloat(sh.value) || 0), 0)
      if (Math.abs(total - 100) > 0.01) return `Percentages must total 100% (currently ${total.toFixed(1)}%)`
    }
    return null
  }

  const handleOpenAdd = () => {
    setForm({
      ...defaultForm(user?.id),
      selectedMemberIds: members.map((m) => m.userId),
      shares: members.map((m) => ({ userId: m.userId, value: '' })),
    })
    setShowAdd(true)
  }

  const handleOpenEdit = (expense: Expense) => {
    const shares = expense.shares.map((s) => ({
      userId: s.userId,
      value: expense.splitType === 'PERCENTAGE' ? String(s.percentage || 0) : String(s.amount),
    }))
    setForm({
      description: expense.description,
      amount: String(expense.amount),
      payerId: expense.payerId,
      splitType: expense.splitType,
      expenseDate: expense.expenseDate || expense.createdAt.slice(0, 10),
      selectedMemberIds: expense.shares.map((s) => s.userId),
      shares,
    })
    setEditingExpense(expense)
  }

  const handleSaveExpense = async () => {
    const err = validateSplit(form)
    if (err) { toast.error(err); return }
    setSaving(true)
    try {
      const payload: CreateExpensePayload = {
        groupId: selectedGroupId,
        payerId: form.payerId,
        description: form.description,
        amount: parseFloat(form.amount),
        splitType: form.splitType,
        expenseDate: form.expenseDate,
        shares: form.selectedMemberIds.map((uid) => {
          const sh = form.shares.find((s) => s.userId === uid)
          const val = parseFloat(sh?.value || '0')
          return {
            userId: uid,
            ...(form.splitType === 'EXACT' ? { amount: val } : {}),
            ...(form.splitType === 'PERCENTAGE' ? { percentage: val } : {}),
          }
        }),
      }

      if (editingExpense) {
        await updateExpense(editingExpense.id, payload)
      } else {
        await addExpense(payload)
      }

      setShowAdd(false)
      setEditingExpense(null)
      setForm(defaultForm(user?.id))
    } catch {
      toast.error(editingExpense ? 'Failed to update expense' : 'Failed to add expense')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this expense?')) {
      await deleteExpense(id)
    }
  }

  const updateSelectedMembers = (userId: string, checked: boolean) => {
    const selected = checked
      ? [...form.selectedMemberIds, userId]
      : form.selectedMemberIds.filter((id) => id !== userId)
    const shares = selected.map((uid) => {
      const existing = form.shares.find((s) => s.userId === uid)
      return existing || { userId: uid, value: '' }
    })
    setForm({ ...form, selectedMemberIds: selected, shares })
  }

  const updateSplitType = (splitType: SplitType) => {
    setForm({ ...form, splitType, shares: form.selectedMemberIds.map((uid) => ({ userId: uid, value: '' })) })
  }

  const updateShareValue = (userId: string, value: string) => {
    setForm({
      ...form,
      shares: form.shares.map((s) => (s.userId === userId ? { ...s, value } : s)),
    })
  }

  const clearFilters = () => {
    setFilters({ userId: '', splitType: '', dateFrom: '', dateTo: '' })
    setSearch('')
  }

  const hasActiveFilters = Object.values(filters).some(Boolean) || search

  if (isLoading && expenses.length === 0) return <PageSpinner />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        subtitle="Track and manage your shared expenses"
        action={
          selectedGroupId
            ? { label: 'Add Expense', onClick: handleOpenAdd }
            : undefined
        }
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={selectedGroupId}
          onChange={(e) => setSelectedGroupId(e.target.value)}
          className="block w-full sm:w-64 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">Select a group...</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <SearchBar value={search} onChange={setSearch} placeholder="Search expenses..." className="flex-1" />
        <Button variant="ghost" onClick={() => setShowFilters(!showFilters)} leftIcon={<Filter className="h-4 w-4" />}>
          Filters{hasActiveFilters ? ' (active)' : ''}
        </Button>
        {hasActiveFilters && (
          <Button variant="ghost" onClick={clearFilters} leftIcon={<X className="h-4 w-4" />}>
            Clear
          </Button>
        )}
      </div>

      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Paid by</label>
                <select
                  value={filters.userId}
                  onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All members</option>
                  {members.map((m) => (
                    <option key={m.userId} value={m.userId}>{m.user.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Split type</label>
                <select
                  value={filters.splitType}
                  onChange={(e) => setFilters({ ...filters, splitType: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">All types</option>
                  {SPLIT_TYPES.map((st) => (
                    <option key={st.value} value={st.value}>{st.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">From date</label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">To date</label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!selectedGroupId ? (
        <EmptyState
          icon={<Receipt className="h-8 w-8" />}
          title="Select a group"
          description="Choose a group above to view its expenses"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-8 w-8" />}
          title={search || hasActiveFilters ? 'No matching expenses' : 'No expenses yet'}
          description={search || hasActiveFilters ? 'Try a different search or clear filters' : 'Add your first expense to this group'}
          action={!search && !hasActiveFilters ? { label: 'Add Expense', onClick: handleOpenAdd } : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((expense) => (
            <Card key={expense.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => setExpandedId(expandedId === expense.id ? null : expense.id)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer flex-shrink-0"
                  >
                    {expandedId === expense.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>
                  <Avatar name={expense.payer.name} avatarUrl={expense.payer.avatar} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{expense.description}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-xs text-gray-500">{expense.payer.name} paid</span>
                      <Badge variant="info">{expense.splitType.toLowerCase()}</Badge>
                      <span className="text-xs text-gray-400">
                        {formatDate(expense.expenseDate || expense.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-lg font-bold text-gray-900">{formatCurrency(expense.amount)}</span>
                  <button
                    onClick={() => handleOpenEdit(expense)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {expandedId === expense.id && (
                <div className="mt-3 pt-3 border-t border-gray-100 pl-8">
                  <p className="text-xs font-medium text-gray-500 mb-2">Breakdown per member</p>
                  <div className="space-y-1.5">
                    {expense.shares.map((share) => (
                      <div key={share.userId} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Avatar name={share.user.name} avatarUrl={share.user.avatar} size="sm" />
                          <span className="text-gray-700">{share.user.name}</span>
                          {share.userId === expense.payerId && (
                            <Badge variant="success">paid</Badge>
                          )}
                        </div>
                        <span className="font-medium text-gray-900">
                          {formatCurrency(share.amount)}
                          {share.percentage != null && (
                            <span className="text-gray-400 font-normal ml-1">
                              ({share.percentage}%)
                            </span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={showAdd}
        onClose={() => { setShowAdd(false); setEditingExpense(null) }}
        title={editingExpense ? 'Edit Expense' : 'Add Expense'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What was the expense for?"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Amount"
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={form.expenseDate}
                onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paid by</label>
            <select
              value={form.payerId}
              onChange={(e) => setForm({ ...form, payerId: e.target.value })}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>{m.user.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Split Type</label>
            <div className="grid grid-cols-3 gap-2">
              {SPLIT_TYPES.map((st) => (
                <button
                  key={st.value}
                  onClick={() => updateSplitType(st.value as SplitType)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    form.splitType === st.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Split with ({form.selectedMemberIds.length} selected)
            </label>
            <div className="max-h-40 overflow-y-auto space-y-1.5 border border-gray-200 rounded-lg p-2">
              {members.map((m) => {
                const checked = form.selectedMemberIds.includes(m.userId)
                return (
                  <label
                    key={m.userId}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
                      checked ? 'bg-indigo-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => updateSelectedMembers(m.userId, e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <Avatar name={m.user.name} avatarUrl={m.user.avatar} size="sm" />
                    <span className="text-sm text-gray-700">{m.user.name}</span>
                  </label>
                )
              })}
            </div>
          </div>

          {(form.splitType === 'EXACT' || form.splitType === 'PERCENTAGE') && form.selectedMemberIds.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {form.splitType === 'EXACT' ? 'Amount per member' : 'Percentage per member'}
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {form.selectedMemberIds.map((uid) => {
                  const member = members.find((m) => m.userId === uid)
                  const share = form.shares.find((s) => s.userId === uid)
                  return (
                    <div key={uid} className="flex items-center gap-2">
                      <Avatar name={member?.user.name || ''} avatarUrl={member?.user.avatar} size="sm" />
                      <span className="text-sm text-gray-700 flex-1">{member?.user.name || ''}</span>
                      <div className="w-28">
                        <input
                          type="number"
                          value={share?.value || ''}
                          onChange={(e) => updateShareValue(uid, e.target.value)}
                          placeholder={form.splitType === 'EXACT' ? 'Amount' : '%'}
                          className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => { setShowAdd(false); setEditingExpense(null) }}>
              Cancel
            </Button>
            <Button onClick={handleSaveExpense} isLoading={saving} leftIcon={<Plus className="h-4 w-4" />}>
              {editingExpense ? 'Update' : 'Add'} Expense
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
