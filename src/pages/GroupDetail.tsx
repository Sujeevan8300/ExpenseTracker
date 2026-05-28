import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useGroupStore } from '@/stores/groupStore'
import { useExpenseStore } from '@/stores/expenseStore'
import { settlementService } from '@/services/settlementService'
import { Card, CardContent, CardHeader } from '@/components/atoms/Card'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Modal } from '@/components/atoms/Modal'
import { PageSpinner } from '@/components/atoms/Spinner'
import { DataTable, type Column } from '@/components/organisms/DataTable'
import { SettlementCard } from '@/components/organisms/SettlementCard'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Alert } from '@/components/molecules/Alert'
import { formatCurrency, formatDate, getInitials } from '@/utils/formatters'
import { ArrowLeft, Receipt, Handshake, Plus, UserMinus, Users, LayoutGrid, UserPlus, X, Search, ChevronDown, ChevronRight, ArrowRight } from 'lucide-react'
import type { Expense, Balance, Settlement, SettlementTransaction } from '@/types'
import toast from 'react-hot-toast'

type Tab = 'expenses' | 'balances' | 'settlements' | 'members'

export function GroupDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentGroup, fetchGroup, isLoading: groupLoading, addMember, removeMember } = useGroupStore()
  const { expenses, fetchExpenses, isLoading: expenseLoading } = useExpenseStore()
  const [activeTab, setActiveTab] = useState<Tab>('expenses')
  const [balances, setBalances] = useState<Balance[]>([])
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [showAddMember, setShowAddMember] = useState(false)
  const [memberEmail, setMemberEmail] = useState('')
  const [addingMember, setAddingMember] = useState(false)
  const [settlementHistory, setSettlementHistory] = useState<SettlementTransaction[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [expandedExpense, setExpandedExpense] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      Promise.all([
        fetchGroup(id),
        fetchExpenses(id),
      ]).finally(() => setLoadingData(false))
    }
  }, [id])

  useEffect(() => {
    if (id && activeTab === 'balances') {
      settlementService.getBalances(id).then(setBalances).catch(() => {})
    }
    if (id && activeTab === 'settlements') {
      Promise.all([
        settlementService.getOptimizedSettlements(id).then(setSettlements).catch(() => {}),
        settlementService.getHistory(id).then(setSettlementHistory).catch(() => {}),
      ])
    }
  }, [id, activeTab])

  if (groupLoading || loadingData) return <PageSpinner />
  if (!currentGroup) return <div className="text-center py-12 text-gray-500">Group not found</div>

  const expenseColumns: Column<Expense>[] = [
    {
      key: 'description',
      header: 'Description',
      render: (e) => {
        const isExpanded = expandedExpense === e.id
        return (
          <div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setExpandedExpense(isExpanded ? null : e.id)}
                className="p-0.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer flex-shrink-0"
              >
                {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
              <p className="font-medium text-gray-900">{e.description}</p>
            </div>
            <p className="text-xs text-gray-500 ml-5">{e.splitType.toLowerCase()} split</p>
            {isExpanded && (
              <div className="mt-2 ml-5 space-y-1 border-l-2 border-indigo-100 pl-3">
                {e.shares.map((share) => (
                  <div key={share.userId} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <Avatar name={share.user.name} avatarUrl={share.user.avatar} size="sm" />
                      <span className="text-gray-600">{share.user.name}</span>
                    </div>
                    <span className="font-medium text-gray-800">
                      {formatCurrency(share.amount)}
                      {share.percentage != null && (
                        <span className="text-gray-400 ml-0.5">({share.percentage}%)</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      },
    },
    {
      key: 'payer',
      header: 'Paid by',
      render: (e) => (
        <div className="flex items-center gap-2">
          <Avatar name={e.payer.name} avatarUrl={e.payer.avatar} size="sm" />
          <span className="text-sm">{e.payer.name}</span>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      render: (e) => <span className="font-semibold text-gray-900">{formatCurrency(e.amount)}</span>,
    },
    {
      key: 'createdAt',
      header: 'Date',
      sortable: true,
      render: (e) => <span className="text-gray-500">{formatDate(e.expenseDate || e.createdAt)}</span>,
    },
  ]

  const tabs = [
    { key: 'expenses', label: 'Expenses', icon: Receipt },
    { key: 'balances', label: 'Balances', icon: Users },
    { key: 'settlements', label: 'Settlements', icon: Handshake },
    { key: 'members', label: 'Members', icon: Users },
  ] as const

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/groups')}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Groups
      </button>

      <div className="flex items-center gap-3 mb-6">
        <Avatar name={currentGroup.name} avatarUrl={currentGroup.imageUrl} size="lg" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{currentGroup.name}</h1>
          <p className="text-sm text-gray-500 mt-1">{currentGroup.description || `${currentGroup.members?.length || 0} members`}</p>
        </div>
      </div>
      {currentGroup.category && (
        <Badge variant="info" className="mb-2">
          <LayoutGrid className="h-3 w-3 mr-1" />
          {currentGroup.category.name}
        </Badge>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{currentGroup.members?.length || 0}</p>
          <p className="text-sm text-gray-500">Members</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{expenses.length}</p>
          <p className="text-sm text-gray-500">Expenses</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(currentGroup.totalExpenses || 0)}</p>
          <p className="text-sm text-gray-500">Total Spent</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-indigo-600">{formatCurrency(currentGroup.totalExpenses ? currentGroup.totalExpenses / (currentGroup.members?.length || 1) : 0)}</p>
          <p className="text-sm text-gray-500">Per Person</p>
        </Card>
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as Tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
              activeTab === key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'expenses' && (
        <Card>
          <CardContent className="p-0">
            {expenses.length === 0 ? (
              <EmptyState
                icon={<Receipt className="h-8 w-8" />}
                title="No expenses yet"
                description="Add your first expense to start tracking"
              />
            ) : (
              <DataTable columns={expenseColumns} data={expenses} keyExtractor={(e) => e.id} />
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'balances' && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Net Balances</h2>
          </CardHeader>
          <CardContent>
            {balances.length === 0 ? (
              <EmptyState icon={<Users className="h-8 w-8" />} title="No balances to show" />
            ) : (
              <div className="space-y-3">
                {balances.map((b) => (
                  <div key={b.userId} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <Avatar name={b.user.name} avatarUrl={b.user.avatar} size="md" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{b.user.name}</p>
                        <p className="text-xs text-gray-500">Paid: {formatCurrency(b.paid)} · Share: {formatCurrency(b.share)}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-semibold ${b.net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {b.net >= 0 ? '+' : ''}{formatCurrency(b.net)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'settlements' && (
        <div className="space-y-6">
          {settlements.length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Recommended Settlements</h2>
                <p className="text-sm text-gray-500">Optimized to minimize transactions</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {settlements.map((s, i) => (
                  <SettlementCard key={i} settlement={s} />
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Settlement History</h2>
            </CardHeader>
            <CardContent>
              {settlementHistory.length === 0 ? (
                <EmptyState icon={<Handshake className="h-8 w-8" />} title="No settlements yet" />
              ) : (
                <div className="space-y-3">
                  {settlementHistory.map((s) => (
                    <div key={s.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
<Avatar name={s.fromUser.name} avatarUrl={s.fromUser.avatar} size="sm" />
                          <ArrowRight className="h-3 w-3 text-gray-400" />
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar name={s.toUser.name} avatarUrl={s.toUser.avatar} size="sm" />
                        <span className="text-sm text-gray-700">{s.toUser.name}</span>
                      </div>
                      <span className="font-semibold text-gray-900">{formatCurrency(s.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'members' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Group Members</h2>
              <Button size="sm" leftIcon={<UserPlus className="h-4 w-4" />} onClick={() => setShowAddMember(true)}>
                Add Member
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {currentGroup.members?.length === 0 ? (
              <EmptyState icon={<Users className="h-8 w-8" />} title="No members" description="Add members to start tracking expenses" />
            ) : (
              <div className="space-y-3">
                {currentGroup.members?.map((member) => (
                  <div key={member.userId} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <Avatar name={member.user.name} avatarUrl={member.user.avatar} size="md" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{member.user.name}</p>
                        <p className="text-xs text-gray-500">{member.user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={member.role === 'ADMIN' ? 'info' : 'default'}>
                        {member.role}
                      </Badge>
                      {member.role !== 'ADMIN' && (
                        <button
                          onClick={async () => {
                            const bal = balances.find((b) => b.userId === member.userId)
                            if (bal && Math.abs(bal.net) > 0.01) {
                              toast.error('Cannot remove member with unsettled balance')
                              return
                            }
                            if (confirm(`Remove ${member.user.name} from group?`)) {
                              try {
                                await removeMember(currentGroup.id, member.userId)
                                toast.success('Member removed')
                              } catch {
                                toast.error('Failed to remove member')
                              }
                            }
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Remove member"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Modal open={showAddMember} onClose={() => setShowAddMember(false)} title="Add Member">
        <div className="space-y-4">
          <Alert variant="info">
            New members will participate only in future expenses. Past expenses remain unchanged.
          </Alert>
          <Input
            label="User Email"
            type="email"
            value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)}
            placeholder="Enter user email to add"
            leftIcon={<Search className="h-4 w-4" />}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => { setShowAddMember(false); setMemberEmail('') }}>Cancel</Button>
            <Button
              onClick={async () => {
                if (!memberEmail.trim()) {
                  toast.error('Please enter an email')
                  return
                }
                if (currentGroup.members?.some((m) => m.user.email === memberEmail.trim())) {
                  toast.error('User is already a member')
                  return
                }
                setAddingMember(true)
                try {
                  await addMember(currentGroup.id, memberEmail.trim())
                  setShowAddMember(false)
                  setMemberEmail('')
                  toast.success('Member added')
                } catch {
                  toast.error('User not found')
                }
                setAddingMember(false)
              }}
              isLoading={addingMember}
              leftIcon={<UserPlus className="h-4 w-4" />}
            >
              Add
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
