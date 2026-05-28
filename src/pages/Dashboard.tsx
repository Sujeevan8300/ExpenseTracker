import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Card, CardContent, CardHeader } from '@/components/atoms/Card'
import { StatsCard } from '@/components/molecules/StatsCard'
import { Button } from '@/components/atoms/Button'
import { Avatar } from '@/components/atoms/Avatar'
import { PageSpinner } from '@/components/atoms/Spinner'
import { PageHeader } from '@/components/templates/PageHeader'
import { SearchBar } from '@/components/molecules/SearchBar'
import { EmptyState } from '@/components/molecules/EmptyState'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import { useAuthStore } from '@/stores/authStore'
import { dashboardService } from '@/services/dashboardService'
import {
  Users, Receipt, ArrowUpCircle, ArrowDownCircle, Wallet,
  Plus, Handshake, TrendingUp, Clock, CheckCircle2, ArrowRight,
  DollarSign, BarChart3, Activity, UserCircle,
} from 'lucide-react'
import type { DashboardStats, ActivityItem } from '@/types'

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899']

function OverviewCards({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatsCard title="Active Groups" value={stats.totalGroups.toString()} icon={<Users className="h-5 w-5" />} variant="default" />
      <StatsCard title="Total Paid" value={formatCurrency(stats.totalPaid)} icon={<ArrowUpCircle className="h-5 w-5" />} variant="success" />
      <StatsCard title="You are Owed" value={formatCurrency(stats.totalOwed)} icon={<DollarSign className="h-5 w-5" />} variant="warning" />
      <StatsCard title="You Owe" value={formatCurrency(stats.totalDebt)} icon={<ArrowDownCircle className="h-5 w-5" />} variant="danger" />
      <StatsCard title="Net Balance" value={formatCurrency(stats.netBalance)} icon={<Wallet className="h-5 w-5" />} variant={stats.netBalance >= 0 ? 'success' : 'danger'} />
    </div>
  )
}

function MonthlyChart({ monthlyTotals }: { monthlyTotals: DashboardStats['monthlyTotals'] }) {
  const data = monthlyTotals.map((m) => ({
    month: new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    total: m.total,
  }))
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Monthly Spending Trend</h2>
      </CardHeader>
      <CardContent>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `₹${v}`} />
              <Tooltip formatter={(value: any) => formatCurrency(value)} />
              <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function GroupSummaries({ stats, onViewGroup }: { stats: DashboardStats; onViewGroup: (id: string) => void }) {
  const [search, setSearch] = useState('')
  const filtered = stats.groupSummaries.filter((g) =>
    g.groupName.toLowerCase().includes(search.toLowerCase())
  )
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Your Groups</h2>
            <p className="text-sm text-gray-500">{stats.totalGroups} active groups</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onViewGroup('all')} leftIcon={<ArrowRight className="h-4 w-4" />}>
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <SearchBar value={search} onChange={setSearch} placeholder="Search groups..." className="mb-3" />
        {filtered.length === 0 ? (
          <EmptyState icon={<Users className="h-8 w-8" />} title={search ? 'No matching groups' : 'No groups yet'} />
        ) : (
          <div className="space-y-2">
            {filtered.map((g) => (
              <div
                key={g.groupId}
                onClick={() => onViewGroup(g.groupId)}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={g.groupName} avatarUrl={g.imageUrl} size="md" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{g.groupName}</p>
                    <p className="text-xs text-gray-500">{g.memberCount} members · {formatCurrency(g.totalExpenses)} total</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${g.yourBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {g.yourBalance >= 0 ? '+' : ''}{formatCurrency(g.yourBalance)}
                  </p>
                  <p className="text-xs text-gray-400">{g.yourBalance >= 0 ? 'to receive' : 'to pay'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ExpenseSummary({ stats }: { stats: DashboardStats }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Expense Summary</h2>
            <p className="text-sm text-gray-500">{stats.totalExpenses} total expenses</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-6">
          {stats.expenseBreakdown.length > 0 && (
            <div className="h-52 w-full lg:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.expenseBreakdown}
                    dataKey="total"
                    nameKey="groupName"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    innerRadius={40}
                  >
                    {stats.expenseBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex-1 space-y-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">By Group</p>
            {stats.expenseBreakdown.map((e, i) => (
              <div key={e.groupName} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-gray-700">{e.groupName}</span>
                </div>
                <span className="font-medium text-gray-900">{formatCurrency(e.total)}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function SettlementSummary({ stats }: { stats: DashboardStats }) {
  const s = stats.settlementSummary
  const maxVal = Math.max(s.totalCleared, s.totalPending, 1)
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Settlement Summary</h2>
        <p className="text-sm text-gray-500">Debt resolution progress</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <p className="text-xs text-emerald-600 font-medium uppercase tracking-wider">Cleared</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{formatCurrency(s.totalCleared)}</p>
            <div className="mt-2 h-2 bg-emerald-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(s.totalCleared / maxVal) * 100}%` }} />
            </div>
            <p className="text-xs text-emerald-500 mt-1">{s.completedCount} completed settlements</p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
            <p className="text-xs text-amber-600 font-medium uppercase tracking-wider">Pending</p>
            <p className="text-2xl font-bold text-amber-700 mt-1">{formatCurrency(s.totalPending)}</p>
            <div className="mt-2 h-2 bg-amber-200 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(s.totalPending / maxVal) * 100}%` }} />
            </div>
            <p className="text-xs text-amber-500 mt-1">{s.pendingCount} pending settlements</p>
          </div>
        </div>
        {s.recentSettlements.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Recent Settlements</p>
            <div className="space-y-2">
              {s.recentSettlements.slice(0, 4).map((st) => (
                <div key={st.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-2 text-sm">
                    <Avatar name={st.fromUser.name} avatarUrl={st.fromUser.avatar} size="sm" />
                    <span className="text-gray-700">{st.fromUser.name}</span>
                    <ArrowRight className="h-3 w-3 text-gray-400" />
                    <Avatar name={st.toUser.name} avatarUrl={st.toUser.avatar} size="sm" />
                    <span className="text-gray-700">{st.toUser.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{formatCurrency(st.amount)}</span>
                    {st.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                    {st.status === 'pending' && <Clock className="h-4 w-4 text-amber-500" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ActivityFeed({ items }: { items: ActivityItem[] }) {
  const icon = (item: ActivityItem) => {
    switch (item.type) {
      case 'expense': return <Receipt className="h-4 w-4 text-indigo-500" />
      case 'settlement': return <Handshake className="h-4 w-4 text-emerald-500" />
      case 'member_added': return <UserCircle className="h-4 w-4 text-blue-500" />
      case 'member_removed': return <UserCircle className="h-4 w-4 text-red-500" />
    }
  }
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState icon={<Activity className="h-8 w-8" />} title="No activity yet" />
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className="mt-0.5 shrink-0">{icon(item)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.description}</p>
                  <p className="text-xs text-gray-500">
                    by {item.user}{item.groupName ? ` · ${item.groupName}` : ''} · {formatDateTime(item.timestamp)}
                  </p>
                </div>
                {item.amount != null && (
                  <span className="text-sm font-semibold text-gray-900 shrink-0">{formatCurrency(item.amount)}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Insights({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-4 text-center">
          <BarChart3 className="h-8 w-8 text-indigo-500 mx-auto mb-2" />
          <p className="text-xs text-gray-500 uppercase tracking-wider">Top Group</p>
          <p className="text-lg font-bold text-gray-900 mt-1">{stats.insights.highestSpendingGroup?.name || '-'}</p>
          <p className="text-sm font-semibold text-indigo-600">{stats.insights.highestSpendingGroup ? formatCurrency(stats.insights.highestSpendingGroup.total) : ''}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <TrendingUp className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
          <p className="text-xs text-gray-500 uppercase tracking-wider">Top Spender</p>
          <p className="text-lg font-bold text-gray-900 mt-1">{stats.insights.highestContributor?.name || '-'}</p>
          <p className="text-sm font-semibold text-emerald-600">{stats.insights.highestContributor ? formatCurrency(stats.insights.highestContributor.total) : ''}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <Activity className="h-8 w-8 text-amber-500 mx-auto mb-2" />
          <p className="text-xs text-gray-500 uppercase tracking-wider">Most Active</p>
          <p className="text-lg font-bold text-gray-900 mt-1">{stats.insights.mostActiveGroup?.name || '-'}</p>
          <p className="text-sm font-semibold text-amber-600">{stats.insights.mostActiveGroup?.count || 0} expenses</p>
        </CardContent>
      </Card>
    </div>
  )
}

export function Dashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await dashboardService.getStats()
        setStats(data)
      } catch {
        // API not ready yet
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <PageSpinner />
  if (!stats) return <PageSpinner />

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name || 'User'}`}
        subtitle="Here's an overview of your finances"
      />

      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate('/groups')} leftIcon={<Plus className="h-4 w-4" />}>Create Group</Button>
        <Button onClick={() => navigate('/expenses')} leftIcon={<Receipt className="h-4 w-4" />}>Add Expense</Button>
        <Button variant="outline" onClick={() => navigate('/settlements')} leftIcon={<Handshake className="h-4 w-4" />}>View Settlements</Button>
      </div>

      {/* Section 1: User Overview */}
      <OverviewCards stats={stats} />

      {/* Section 1 continued: Monthly chart */}
      {stats.monthlyTotals.length > 0 && <MonthlyChart monthlyTotals={stats.monthlyTotals} />}

      {/* Section 2: Group Summary + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GroupSummaries stats={stats} onViewGroup={(id) => navigate(id === 'all' ? '/groups' : `/groups/${id}`)} />
        <ActivityFeed items={stats.recentActivity} />
      </div>

      {/* Section 3: Expense Summary */}
      <ExpenseSummary stats={stats} />

      {/* Section 4: Settlement Summary */}
      <SettlementSummary stats={stats} />

      {/* Insights */}
      <Insights stats={stats} />
    </div>
  )
}
