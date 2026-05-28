import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/atoms/Card'
import { Button } from '@/components/atoms/Button'
import { PageSpinner } from '@/components/atoms/Spinner'
import { PageHeader } from '@/components/templates/PageHeader'
import { SettlementCard } from '@/components/organisms/SettlementCard'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Alert } from '@/components/molecules/Alert'
import { useGroupStore } from '@/stores/groupStore'
import { settlementService } from '@/services/settlementService'
import { useAuthStore } from '@/stores/authStore'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { Handshake, ArrowRight, X, Filter, XCircle, Clock, ScrollText, Map } from 'lucide-react'
import type { Balance, Settlement, SettlementTransaction, SettlementSummary } from '@/types'
import toast from 'react-hot-toast'

type SubTab = 'plan' | 'history'

interface HistoryFilters {
  userId: string
  status: string
  dateFrom: string
  dateTo: string
}

export function Settlements() {
  const { groups, fetchGroups } = useGroupStore()
  const { user } = useAuthStore()
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('plan')
  const [balances, setBalances] = useState<Balance[]>([])
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [history, setHistory] = useState<SettlementTransaction[]>([])
  const [summary, setSummary] = useState<SettlementSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [settlingIds, setSettlingIds] = useState<Set<string>>(new Set())
  const [showHistoryFilters, setShowHistoryFilters] = useState(false)
  const [historyFilters, setHistoryFilters] = useState<HistoryFilters>({
    userId: '', status: '', dateFrom: '', dateTo: '',
  })

  useEffect(() => {
    fetchGroups()
  }, [])

  useEffect(() => {
    if (!selectedGroupId) return
    loadData()
  }, [selectedGroupId])

  const loadData = async () => {
    setLoading(true)
    try {
      const [b, s, h, sm] = await Promise.all([
        settlementService.getBalances(selectedGroupId),
        settlementService.getOptimizedSettlements(selectedGroupId),
        settlementService.getHistory(selectedGroupId),
        settlementService.getSummary(selectedGroupId),
      ])
      setBalances(b)
      setSettlements(s)
      setHistory(h)
      setSummary(sm)
    } catch {
      toast.error('Failed to load settlement data')
    }
    setLoading(false)
  }

  const selectedGroup = groups.find((g) => g.id === selectedGroupId)
  const members = selectedGroup?.members || []

  const filteredHistory = useMemo(() => {
    return history.filter((s) => {
      if (historyFilters.userId && s.fromUserId !== historyFilters.userId && s.toUserId !== historyFilters.userId) return false
      if (historyFilters.status && s.status !== historyFilters.status) return false
      const d = s.settledAt.slice(0, 10)
      if (historyFilters.dateFrom && d < historyFilters.dateFrom) return false
      if (historyFilters.dateTo && d > historyFilters.dateTo) return false
      return true
    })
  }, [history, historyFilters])

  const hasHistoryFilters = Object.values(historyFilters).some(Boolean)

  const handleSettle = async (settlement: Settlement) => {
    const key = `${settlement.from.id}->${settlement.to.id}`
    setSettlingIds((prev) => new Set(prev).add(key))
    try {
      await settlementService.settle(selectedGroupId, settlement.from.id, settlement.to.id, settlement.amount)
      toast.success(`Settlement recorded: ${settlement.from.name} paid ${settlement.to.name}`)
      await loadData()
    } catch {
      toast.error('Failed to record settlement')
    }
    setSettlingIds((prev) => { const next = new Set(prev); next.delete(key); return next })
  }

  const handleCancel = async (settlementId: string) => {
    if (!window.confirm('Cancel this settlement?')) return
    try {
      await settlementService.cancelSettlement(settlementId, user?.id || '')
      toast.success('Settlement cancelled')
      await loadData()
    } catch {
      toast.error('Failed to cancel settlement')
    }
  }

  const clearHistoryFilters = () => {
    setHistoryFilters({ userId: '', status: '', dateFrom: '', dateTo: '' })
  }

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-6">
      <PageHeader title="Settlements" subtitle="Optimize and track debt settlements" />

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

      {!selectedGroupId ? (
        <EmptyState
          icon={<Handshake className="h-8 w-8" />}
          title="Select a group"
          description="Choose a group to view settlements"
        />
      ) : (
        <>
          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card className="p-4">
                <p className="text-sm text-gray-500">Total Cleared</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.totalCleared)}</p>
                <p className="text-xs text-gray-400">{summary.completedCount} settlements</p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-gray-500">Total Outstanding</p>
                <p className="text-2xl font-bold text-amber-600">{formatCurrency(summary.totalOutstanding)}</p>
                <p className="text-xs text-gray-400">remaining debt</p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-gray-500">Pending Payments</p>
                <p className="text-2xl font-bold text-indigo-600">{formatCurrency(summary.totalPending)}</p>
                <p className="text-xs text-gray-400">{summary.pendingCount} pending</p>
              </Card>
              <Card className="p-4">
                <p className="text-sm text-gray-500">Cancelled</p>
                <p className="text-2xl font-bold text-gray-500">{summary.cancelledCount}</p>
                <p className="text-xs text-gray-400">settlements cancelled</p>
              </Card>
            </div>
          )}

          {balances.length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Current Balances</h2>
                <p className="text-sm text-gray-500">Who paid vs what they owe</p>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left px-4 py-3 font-medium text-gray-600">Member</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-600">Paid</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-600">Share</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-600">Net</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {balances.map((b) => (
                        <tr key={b.userId} className="border-b border-gray-50 hover:bg-gray-50/50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Avatar name={b.user.name} avatarUrl={b.user.avatar} size="sm" />
                              <span className="font-medium text-gray-900">{b.user.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-gray-900">{formatCurrency(b.paid)}</td>
                          <td className="px-4 py-3 text-right font-medium text-gray-900">{formatCurrency(b.share)}</td>
                          <td className="px-4 py-3 text-right">
                            <span className={`font-semibold ${b.net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                              {b.net >= 0 ? '+' : ''}{formatCurrency(b.net)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {b.net > 0.01 ? (
                              <Badge variant="success">to receive</Badge>
                            ) : b.net < -0.01 ? (
                              <Badge variant="warning">to pay</Badge>
                            ) : (
                              <Badge variant="info">settled</Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
            <button
              onClick={() => setActiveSubTab('plan')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeSubTab === 'plan'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Map className="h-4 w-4" />
              Optimized Settlement Plan
            </button>
            <button
              onClick={() => setActiveSubTab('history')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                activeSubTab === 'history'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <ScrollText className="h-4 w-4" />
              Settlement History
            </button>
          </div>

          {activeSubTab === 'plan' && (
            <>
              {settlements.length > 0 ? (
                <div className="space-y-3">
                  {settlements.map((s, i) => {
                    const key = `${s.from.id}->${s.to.id}`
                    return (
                      <SettlementCard
                        key={i}
                        settlement={s}
                        onSettle={() => handleSettle(s)}
                        isSettling={settlingIds.has(key)}
                      />
                    )
                  })}
                </div>
              ) : (
                <Alert variant="success" title="All Settled Up!">
                  There are no outstanding debts in this group.
                </Alert>
              )}
            </>
          )}

          {activeSubTab === 'history' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">Past Settlement Transactions</h2>
                    <p className="text-sm text-gray-500">Complete record of all settlements</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {hasHistoryFilters && (
                      <Button variant="ghost" size="sm" onClick={clearHistoryFilters} leftIcon={<X className="h-4 w-4" />}>
                        Clear
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => setShowHistoryFilters(!showHistoryFilters)} leftIcon={<Filter className="h-4 w-4" />}>
                      Filters
                    </Button>
                  </div>
                </div>
                {showHistoryFilters && (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">User</label>
                      <select
                        value={historyFilters.userId}
                        onChange={(e) => setHistoryFilters({ ...historyFilters, userId: e.target.value })}
                        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="">All users</option>
                        {members.map((m) => (
                          <option key={m.userId} value={m.userId}>{m.user.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                      <select
                        value={historyFilters.status}
                        onChange={(e) => setHistoryFilters({ ...historyFilters, status: e.target.value })}
                        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="">All statuses</option>
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">From date</label>
                      <input
                        type="date"
                        value={historyFilters.dateFrom}
                        onChange={(e) => setHistoryFilters({ ...historyFilters, dateFrom: e.target.value })}
                        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">To date</label>
                      <input
                        type="date"
                        value={historyFilters.dateTo}
                        onChange={(e) => setHistoryFilters({ ...historyFilters, dateTo: e.target.value })}
                        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {filteredHistory.length === 0 ? (
                  <EmptyState icon={<Handshake className="h-8 w-8" />} title={hasHistoryFilters ? 'No matching settlements' : 'No settlement history'} />
                ) : (
                  <div className="space-y-2">
                    {filteredHistory.map((s) => (
                      <div key={s.id} className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex items-center gap-2">
                            <Avatar name={s.fromUser.name} avatarUrl={s.fromUser.avatar} size="sm" />
                            <span className="text-sm font-medium text-gray-900">{s.fromUser.name}</span>
                          </div>
                          <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />
                          <div className="flex items-center gap-2">
                            <Avatar name={s.toUser.name} avatarUrl={s.toUser.avatar} size="sm" />
                            <span className="text-sm font-medium text-gray-900">{s.toUser.name}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">{formatCurrency(s.amount)}</p>
                            <p className="text-xs text-gray-500">{formatDate(s.settledAt)}</p>
                          </div>
                          {s.status === 'completed' && <Badge variant="success">completed</Badge>}
                          {s.status === 'pending' && (
                            <Badge variant="warning">
                              <Clock className="h-3 w-3 mr-0.5 inline" />
                              pending
                            </Badge>
                          )}
                          {s.status === 'cancelled' && <Badge variant="info">cancelled</Badge>}
                          {s.status === 'pending' && (
                            <button
                              onClick={() => handleCancel(s.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Cancel settlement"
                            >
                              <XCircle className="h-4 w-4" />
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
        </>
      )}
    </div>
  )
}
