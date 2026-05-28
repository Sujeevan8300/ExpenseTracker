import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/atoms/Card'
import { PageHeader } from '@/components/templates/PageHeader'
import { formatCurrency } from '@/utils/formatters'
import { useGroupStore } from '@/stores/groupStore'
import { useAuthStore } from '@/stores/authStore'
import { Badge } from '@/components/atoms/Badge'
import { Avatar } from '@/components/atoms/Avatar'
import { settlementService } from '@/services/settlementService'
import { BarChart3, TrendingUp, Wallet, Handshake } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import type { Balance } from '@/types'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

export function Reports() {
  const { user } = useAuthStore()
  const { groups, fetchGroups } = useGroupStore()
  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [balances, setBalances] = useState<Balance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGroups().finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (selectedGroupId) {
      settlementService.getBalances(selectedGroupId).then(setBalances).catch(() => {})
    }
  }, [selectedGroupId])

  const selectedGroup = groups.find((g) => g.id === selectedGroupId)

  const chartData = balances.map((b) => ({
    name: b.user.name,
    paid: b.paid,
    share: b.share,
    net: b.net,
  }))

  const pieData = balances
    .filter((b) => b.net > 0)
    .map((b) => ({
      name: b.user.name,
      value: Math.abs(b.net),
    }))

  const totalPositive = balances.filter((b) => b.net > 0).reduce((sum, b) => sum + b.net, 0)
  const totalNegative = balances.filter((b) => b.net < 0).reduce((sum, b) => sum + Math.abs(b.net), 0)

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Financial summaries and insights" />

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

      {selectedGroup && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-indigo-100 text-indigo-600">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Spent</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(selectedGroup.totalExpenses || 0)}</p>
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-600">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">You are Owed</p>
                <p className="text-xl font-bold text-emerald-600">{formatCurrency(totalPositive)}</p>
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-red-100 text-red-600">
                <Handshake className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-gray-500">You Owe</p>
                <p className="text-xl font-bold text-red-600">{formatCurrency(totalNegative)}</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {selectedGroup && balances.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Paid vs Share</h2>
              <p className="text-sm text-gray-500">Comparison of what each person paid vs their share</p>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    formatter={(value: any) => [formatCurrency(Number(value))]}
                  />
                  <Bar dataKey="paid" fill="#6366f1" radius={[4, 4, 0, 0]} name="Paid" />
                  <Bar dataKey="share" fill="#94a3b8" radius={[4, 4, 0, 0]} name="Share" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Net Balance Distribution</h2>
              <p className="text-sm text-gray-500">Who is owed money (positive balances)</p>
            </CardHeader>
            <CardContent className="h-80">
              {pieData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No positive balances
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [formatCurrency(Number(value))]} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {selectedGroup && balances.length > 0 && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Detailed Balances</h2>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-500">Member</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500">Total Paid</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500">Total Share</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500">Net Balance</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {balances.map((b) => (
                    <tr key={b.userId} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Avatar name={b.user.name} avatarUrl={b.user.avatar} size="sm" />
                          <span className="font-medium text-gray-900">{b.user.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">{formatCurrency(b.paid)}</td>
                      <td className="py-3 px-4 text-right">{formatCurrency(b.share)}</td>
                      <td className={`py-3 px-4 text-right font-semibold ${b.net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {b.net >= 0 ? '+' : ''}{formatCurrency(b.net)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Badge variant={b.net > 0 ? 'success' : b.net < 0 ? 'danger' : 'default'}>
                          {b.net > 0 ? 'gets back' : b.net < 0 ? 'owes' : 'settled'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {!selectedGroupId && (
        <Card className="p-12">
          <div className="text-center">
            <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a group</h3>
            <p className="text-gray-500">Choose a group above to view detailed reports and charts</p>
          </div>
        </Card>
      )}
    </div>
  )
}
