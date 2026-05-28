import { mockUsers, mockGroups, mockExpenses, mockSettlements, mockCategories } from './data'
import type {
  User, Group, Expense, Balance, Settlement, SettlementTransaction, SettlementSummary,
  CreateExpensePayload, DashboardStats, DashboardGroupSummary, ActivityItem, ReportData, AuthResponse,
  LoginCredentials, RegisterCredentials, GroupMember, GroupCategory,
  CreateCategoryPayload, UpdateCategoryPayload, CreateGroupPayload,
} from '@/types'

// Simulate network delay
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

// ── Helpers ──
let expenseIdCounter = 100
let settlementIdCounter = 100
let categoryIdCounter = 100

function nextExpenseId() { return `e${++expenseIdCounter}` }
function nextSettlementId() { return `st${++settlementIdCounter}` }
function nextCategoryId() { return `cat${++categoryIdCounter}` }

// ── Auth ──
export async function mockLogin(credentials: LoginCredentials): Promise<AuthResponse> {
  await delay()
  const user = mockUsers.find((u) => u.email === credentials.email)
  if (!user || credentials.password !== 'demo1234') {
    throw new Error('Invalid email or password')
  }
  return { token: 'mock-jwt-token-' + user.id, user }
}

export async function mockRegister(credentials: RegisterCredentials): Promise<AuthResponse> {
  await delay()
  const exists = mockUsers.find((u) => u.email === credentials.email)
  if (exists) throw new Error('Email already registered')
  const newUser: User = {
    id: `u${mockUsers.length + 1}`,
    name: credentials.name,
    email: credentials.email,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  mockUsers.push(newUser)
  return { token: 'mock-jwt-token-' + newUser.id, user: newUser }
}

export async function mockGetProfile(): Promise<User> {
  await delay()
  return mockUsers[0]
}

export async function mockUpdateProfile(updates: Partial<User>): Promise<User> {
  await delay()
  return { ...mockUsers[0], ...updates, updatedAt: new Date().toISOString() }
}

// ── Groups ──
export async function mockGetAllGroups(): Promise<Group[]> {
  await delay()
  const currentUserId = 'u1'
  return mockGroups.filter((g) =>
    g.members?.some((m) => m.userId === currentUserId)
  )
}

export async function mockGetGroupById(id: string): Promise<Group> {
  await delay()
  const group = mockGroups.find((g) => g.id === id)
  if (!group) throw new Error('Group not found')
  return group
}

export async function mockCreateGroup(data: CreateGroupPayload): Promise<Group> {
  await delay()
  const currentUser = mockUsers[0]
  const category = mockCategories.find((c) => c.id === data.categoryId)
  const members: GroupMember[] = [
    { id: `gm${Date.now()}`, userId: currentUser.id, groupId: `g${mockGroups.length + 1}`, role: 'ADMIN', user: currentUser, joinedAt: new Date().toISOString() },
  ]
  if (data.memberIds) {
    for (const uid of data.memberIds) {
      const u = mockUsers.find((m) => m.id === uid)
      if (u && !members.some((m) => m.userId === uid)) {
        members.push({ id: `gm${Date.now()}_${uid}`, userId: uid, groupId: `g${mockGroups.length + 1}`, role: 'MEMBER', user: u, joinedAt: new Date().toISOString() })
      }
    }
  }
  const newGroup: Group = {
    id: `g${mockGroups.length + 1}`,
    name: data.name,
    description: data.description,
    imageUrl: data.imageUrl,
    categoryId: data.categoryId,
    category: category || undefined,
    adminId: currentUser.id,
    totalExpenses: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    members,
  }
  mockGroups.push(newGroup)
  if (category) category.groupCount = (category.groupCount || 0) + 1
  return newGroup
}

export async function mockUpdateGroup(id: string, data: Partial<CreateGroupPayload & { name?: string; description?: string; categoryId?: string }>): Promise<Group> {
  await delay()
  const group = mockGroups.find((g) => g.id === id)
  if (!group) throw new Error('Group not found')
  if (data.name !== undefined) group.name = data.name
  if (data.description !== undefined) group.description = data.description
  if (data.imageUrl !== undefined) group.imageUrl = data.imageUrl
  if (data.categoryId !== undefined) {
    const oldCat = mockCategories.find((c) => c.id === group.categoryId)
    const newCat = mockCategories.find((c) => c.id === data.categoryId)
    group.categoryId = data.categoryId
    group.category = newCat || undefined
    if (oldCat) oldCat.groupCount = Math.max(0, (oldCat.groupCount || 0) - 1)
    if (newCat) newCat.groupCount = (newCat.groupCount || 0) + 1
  }
  group.updatedAt = new Date().toISOString()
  return group
}

export async function mockDeleteGroup(id: string): Promise<void> {
  await delay()
  const idx = mockGroups.findIndex((g) => g.id === id)
  if (idx === -1) throw new Error('Group not found')
  const [group] = mockGroups.splice(idx, 1)
  const cat = mockCategories.find((c) => c.id === group.categoryId)
  if (cat) cat.groupCount = Math.max(0, (cat.groupCount || 0) - 1)
}

export async function mockAddMember(groupId: string, emailOrId: string): Promise<GroupMember> {
  await delay()
  const group = mockGroups.find((g) => g.id === groupId)
  const user = mockUsers.find((u) => u.id === emailOrId || u.email === emailOrId)
  if (!group || !user) throw new Error('User not found')
  const member: GroupMember = {
    id: `gm${Date.now()}`,
    userId: user.id,
    groupId: group.id,
    role: 'MEMBER',
    user,
    joinedAt: new Date().toISOString(),
  }
  group.members.push(member)
  return member
}

export async function mockRemoveMember(groupId: string, userId: string): Promise<void> {
  await delay()
  const group = mockGroups.find((g) => g.id === groupId)
  if (group) {
    group.members = group.members.filter((m) => m.userId !== userId)
  }
}

// ── Expenses ──
export async function mockGetExpensesByGroup(groupId: string): Promise<Expense[]> {
  await delay()
  return mockExpenses.filter((e) => e.groupId === groupId)
}

export async function mockCreateExpense(payload: CreateExpensePayload): Promise<Expense> {
  await delay()
  const payer = mockUsers.find((u) => u.id === payload.payerId)!
  const amount = payload.amount
  const memberCount = payload.shares.length

  const shares = payload.shares.map((s, i) => {
    let shareAmount = 0
    if (payload.splitType === 'EQUAL') {
      shareAmount = Math.round((amount / memberCount) * 100) / 100
    } else if (payload.splitType === 'EXACT') {
      shareAmount = s.amount || 0
    } else if (payload.splitType === 'PERCENTAGE') {
      shareAmount = Math.round((amount * (s.percentage || 0)) / 100 * 100) / 100
    }
    const user = mockUsers.find((u) => u.id === s.userId)!
    return {
      id: `es${Date.now() + i}`,
      expenseId: '',
      userId: s.userId,
      user,
      amount: shareAmount,
      percentage: s.percentage,
    }
  })

  const expense: Expense = {
    id: nextExpenseId(),
    groupId: payload.groupId,
    payerId: payload.payerId,
    payer,
    description: payload.description,
    amount: payload.amount,
    splitType: payload.splitType,
    expenseDate: payload.expenseDate,
    shares,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  mockExpenses.unshift(expense)

  const group = mockGroups.find((g) => g.id === payload.groupId)
  if (group) {
    group.totalExpenses = (group.totalExpenses || 0) + amount
  }

  return expense
}

export async function mockUpdateExpense(id: string, payload: Partial<CreateExpensePayload>): Promise<Expense> {
  await delay()
  const idx = mockExpenses.findIndex((e) => e.id === id)
  if (idx === -1) throw new Error('Expense not found')
  const existing = mockExpenses[idx]

  const oldAmount = existing.amount
  const newAmount = payload.amount ?? oldAmount

  const payer = payload.payerId ? mockUsers.find((u) => u.id === payload.payerId)! : existing.payer

  let shares = existing.shares
  if (payload.shares) {
    const memberCount = payload.shares.length
    shares = payload.shares.map((s, i) => {
      let shareAmount = 0
      const st = payload.splitType || existing.splitType
      if (st === 'EQUAL') {
        shareAmount = Math.round((newAmount / memberCount) * 100) / 100
      } else if (st === 'EXACT') {
        shareAmount = s.amount || 0
      } else if (st === 'PERCENTAGE') {
        shareAmount = Math.round((newAmount * (s.percentage || 0)) / 100 * 100) / 100
      }
      const user = mockUsers.find((u) => u.id === s.userId)!
      return {
        id: existing.shares[i]?.id || `es${Date.now() + i}`,
        expenseId: id,
        userId: s.userId,
        user,
        amount: shareAmount,
        percentage: s.percentage,
      }
    })
  }

  const updated: Expense = {
    ...existing,
    description: payload.description ?? existing.description,
    amount: newAmount,
    payerId: payload.payerId ?? existing.payerId,
    payer,
    splitType: payload.splitType ?? existing.splitType,
    expenseDate: payload.expenseDate ?? existing.expenseDate,
    shares,
    updatedAt: new Date().toISOString(),
  }
  mockExpenses[idx] = updated

  const group = mockGroups.find((g) => g.id === existing.groupId)
  if (group) {
    group.totalExpenses = (group.totalExpenses || 0) - oldAmount + newAmount
  }

  return updated
}

export async function mockDeleteExpense(id: string): Promise<void> {
  await delay()
  const idx = mockExpenses.findIndex((e) => e.id === id)
  if (idx !== -1) {
    const [expense] = mockExpenses.splice(idx, 1)
    const group = mockGroups.find((g) => g.id === expense.groupId)
    if (group) {
      group.totalExpenses = Math.max(0, (group.totalExpenses || 0) - expense.amount)
    }
  }
}

// ── Settlement / Balances ──
export async function mockGetBalances(groupId: string): Promise<Balance[]> {
  await delay()
  const groupExpenses = mockExpenses.filter((e) => e.groupId === groupId)
  const group = mockGroups.find((g) => g.id === groupId)
  if (!group) return []

  const memberMap = new Map<string, { paid: number; share: number }>()
  group.members.forEach((m) => memberMap.set(m.userId, { paid: 0, share: 0 }))

  groupExpenses.forEach((expense) => {
    const payerId = expense.payerId
    const current = memberMap.get(payerId)
    if (current) current.paid += expense.amount

    expense.shares.forEach((share) => {
      const s = memberMap.get(share.userId)
      if (s) s.share += share.amount
    })
  })

  return Array.from(memberMap.entries()).map(([userId, { paid, share }]) => {
    const user = mockUsers.find((u) => u.id === userId)!
    return { userId, user, paid: Math.round(paid * 100) / 100, share: Math.round(share * 100) / 100, net: Math.round((paid - share) * 100) / 100 }
  })
}

export async function mockGetOptimizedSettlements(groupId: string): Promise<Settlement[]> {
  await delay()
  const balances = await mockGetBalances(groupId)

  const creditors = balances.filter((b) => b.net > 0).sort((a, b) => b.net - a.net)
  const debtors = balances.filter((b) => b.net < 0).sort((a, b) => a.net - b.net)

  const settlements: Settlement[] = []
  let ci = 0
  let di = 0

  while (ci < creditors.length && di < debtors.length) {
    const amount = Math.min(creditors[ci].net, Math.abs(debtors[di].net))
    if (amount > 0.01) {
      settlements.push({
        from: debtors[di].user,
        to: creditors[ci].user,
        amount: Math.round(amount * 100) / 100,
      })
    }
    creditors[ci].net -= amount
    debtors[di].net += amount
    if (creditors[ci].net < 0.01) ci++
    if (Math.abs(debtors[di].net) < 0.01) di++
  }

  return settlements
}

export async function mockGetSettlementHistory(groupId: string): Promise<SettlementTransaction[]> {
  await delay()
  return mockSettlements.filter((s) => s.groupId === groupId)
}

export async function mockSettleDebt(groupId: string, fromUserId: string, toUserId: string, amount: number): Promise<SettlementTransaction> {
  await delay()
  const fromUser = mockUsers.find((u) => u.id === fromUserId)!
  const toUser = mockUsers.find((u) => u.id === toUserId)!
  const settlement: SettlementTransaction = {
    id: nextSettlementId(),
    groupId,
    fromUserId,
    toUserId,
    fromUser,
    toUser,
    amount,
    status: 'completed',
    settledAt: new Date().toISOString(),
  }
  mockSettlements.push(settlement)
  return settlement
}

export async function mockCancelSettlement(settlementId: string, cancelledBy: string): Promise<void> {
  await delay()
  const settlement = mockSettlements.find((s) => s.id === settlementId)
  if (!settlement) throw new Error('Settlement not found')
  if (settlement.status !== 'pending') throw new Error('Only pending settlements can be cancelled')
  settlement.status = 'cancelled'
  settlement.cancelledAt = new Date().toISOString()
  settlement.cancelledBy = cancelledBy
}

export async function mockGetSettlementSummary(groupId: string): Promise<SettlementSummary> {
  await delay()
  const settlements = mockSettlements.filter((s) => s.groupId === groupId)
  const balances = await mockGetBalances(groupId)
  const totalOutstanding = balances.reduce((sum, b) => sum + Math.max(0, b.net), 0)
  return {
    totalPending: settlements.filter((s) => s.status === 'pending').reduce((sum, s) => sum + s.amount, 0),
    totalCleared: settlements.filter((s) => s.status === 'completed').reduce((sum, s) => sum + s.amount, 0),
    totalOutstanding: Math.round(totalOutstanding * 100) / 100,
    pendingCount: settlements.filter((s) => s.status === 'pending').length,
    completedCount: settlements.filter((s) => s.status === 'completed').length,
    cancelledCount: settlements.filter((s) => s.status === 'cancelled').length,
  }
}

// ── Dashboard ──
export async function mockGetDashboardStats(): Promise<DashboardStats> {
  await delay()
  const currentUser = mockUsers[0]
  const userGroups = mockGroups
  const userExpenses = mockExpenses.filter((e) => e.shares.some((s) => s.userId === currentUser.id))

  const totalPaid = mockExpenses.filter((e) => e.payerId === currentUser.id).reduce((s, e) => s + e.amount, 0)
  const totalShare = userExpenses.reduce((s, e) => {
    const share = e.shares.find((sh) => sh.userId === currentUser.id)
    return s + (share?.amount || 0)
  }, 0)
  const netBalance = Math.round((totalPaid - totalShare) * 100) / 100

  const balances = await mockGetBalances(userGroups[0]?.id || '')

  const groupSummaries: DashboardGroupSummary[] = userGroups.map((g) => {
    const gExpenses = mockExpenses.filter((e) => e.groupId === g.id)
    const gTotal = gExpenses.reduce((s, e) => s + e.amount, 0)
    const myShare = gExpenses.reduce((s, e) => {
      const sh = e.shares.find((sh) => sh.userId === currentUser.id)
      return s + (sh?.amount || 0)
    }, 0)
    const myPaid = gExpenses.filter((e) => e.payerId === currentUser.id).reduce((s, e) => s + e.amount, 0)
    return {
      groupId: g.id,
      groupName: g.name,
      imageUrl: g.imageUrl,
      totalExpenses: gTotal,
      memberCount: g.members.length,
      yourBalance: Math.round((myPaid - myShare) * 100) / 100,
      recentExpenses: gExpenses.slice(0, 3),
    }
  })

  const completedSettlements = mockSettlements.filter((s) => s.status === 'completed')
  const pendingSettlements = mockSettlements.filter((s) => s.status === 'pending')
  const totalCleared = completedSettlements.reduce((s, st) => s + st.amount, 0)
  const totalPending = pendingSettlements.reduce((s, st) => s + st.amount, 0)

  const monthlyMap = new Map<string, number>()
  mockExpenses.forEach((e) => {
    const key = e.createdAt.slice(0, 7)
    monthlyMap.set(key, (monthlyMap.get(key) || 0) + e.amount)
  })
  const monthlyTotals = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, total]) => ({ month, total }))

  const expenseBreakdown = userGroups.map((g) => {
    const gExpenses = mockExpenses.filter((e) => e.groupId === g.id)
    return {
      groupName: g.name,
      total: gExpenses.reduce((s, e) => s + e.amount, 0),
      count: gExpenses.length,
    }
  }).filter((e) => e.count > 0)

  const highestSpendingGroup = expenseBreakdown.length > 0
    ? expenseBreakdown.reduce((a, b) => (a.total > b.total ? a : b))
    : null

  const contributorMap = new Map<string, number>()
  mockExpenses.forEach((e) => {
    contributorMap.set(e.payer.name, (contributorMap.get(e.payer.name) || 0) + e.amount)
  })
  const highestContributor = contributorMap.size > 0
    ? Array.from(contributorMap.entries()).reduce((a, b) => (a[1] > b[1] ? a : b))
    : null

  const groupCountMap = new Map<string, number>()
  mockExpenses.forEach((e) => {
    const g = mockGroups.find((g) => g.id === e.groupId)
    if (g) groupCountMap.set(g.name, (groupCountMap.get(g.name) || 0) + 1)
  })
  const mostActiveGroup = groupCountMap.size > 0
    ? Array.from(groupCountMap.entries()).reduce((a, b) => (a[1] > b[1] ? a : b))
    : null

  const activityItems: ActivityItem[] = [
    ...mockExpenses.slice(0, 5).map((e) => ({
      id: `a-exp-${e.id}`,
      type: 'expense' as const,
      description: e.description,
      amount: e.amount,
      user: e.payer.name,
      groupName: mockGroups.find((g) => g.id === e.groupId)?.name,
      timestamp: e.createdAt,
    })),
    ...mockSettlements.slice(0, 3).map((s) => ({
      id: `a-stl-${s.id}`,
      type: 'settlement' as const,
      description: `${s.fromUser.name} → ${s.toUser.name}`,
      amount: s.amount,
      user: s.fromUser.name,
      groupName: mockGroups.find((g) => g.id === s.groupId)?.name,
      timestamp: s.settledAt,
    })),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
   .slice(0, 8)

  return {
    totalGroups: mockGroups.length,
    totalExpenses: mockExpenses.length,
    totalPaid: Math.round(totalPaid * 100) / 100,
    totalOwed: Math.round(totalShare * 100) / 100,
    totalDebt: Math.round(Math.max(0, -netBalance) * 100) / 100,
    netBalance,
    recentActivity: activityItems,
    balances,
    groupSummaries,
    settlementSummary: {
      totalPending,
      totalCleared,
      pendingCount: pendingSettlements.length,
      completedCount: completedSettlements.length,
      recentSettlements: mockSettlements.slice(0, 5),
    },
    expenseBreakdown,
    monthlyTotals,
    insights: {
      highestSpendingGroup: highestSpendingGroup ? { name: highestSpendingGroup.groupName, total: Math.round(highestSpendingGroup.total * 100) / 100 } : null,
      highestContributor: highestContributor ? { name: highestContributor[0], total: Math.round(highestContributor[1] * 100) / 100 } : null,
      mostActiveGroup: mostActiveGroup ? { name: mostActiveGroup[0], count: mostActiveGroup[1] } : null,
    },
  }
}

// ── Categories ──
export async function mockGetAllCategories(): Promise<GroupCategory[]> {
  await delay()
  return [...mockCategories]
}

export async function mockGetCategoryById(id: string): Promise<GroupCategory> {
  await delay()
  const cat = mockCategories.find((c) => c.id === id)
  if (!cat) throw new Error('Category not found')
  return cat
}

export async function mockCreateCategory(payload: CreateCategoryPayload): Promise<GroupCategory> {
  await delay()
  const exists = mockCategories.find((c) => c.name.toLowerCase() === payload.name.toLowerCase())
  if (exists) throw new Error('Category name must be unique')
  if (!payload.name.trim()) throw new Error('Category name cannot be empty')
  const cat: GroupCategory = {
    id: nextCategoryId(),
    name: payload.name,
    description: payload.description,
    isActive: true,
    groupCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  mockCategories.push(cat)
  return cat
}

export async function mockUpdateCategory(id: string, payload: UpdateCategoryPayload): Promise<GroupCategory> {
  await delay()
  const cat = mockCategories.find((c) => c.id === id)
  if (!cat) throw new Error('Category not found')
  if (payload.name) {
    const dup = mockCategories.find((c) => c.name.toLowerCase() === payload.name!.toLowerCase() && c.id !== id)
    if (dup) throw new Error('Category name must be unique')
    cat.name = payload.name
  }
  if (payload.description !== undefined) cat.description = payload.description
  if (payload.isActive !== undefined) cat.isActive = payload.isActive
  cat.updatedAt = new Date().toISOString()
  return { ...cat }
}

export async function mockDeleteCategory(id: string): Promise<void> {
  await delay()
  const cat = mockCategories.find((c) => c.id === id)
  if (!cat) throw new Error('Category not found')
  if (cat.groupCount > 0) throw new Error('Cannot delete category linked to existing groups')
  const idx = mockCategories.findIndex((c) => c.id === id)
  if (idx !== -1) mockCategories.splice(idx, 1)
}

export async function mockGetReports(): Promise<ReportData> {
  await delay()
  return {
    groupWise: mockGroups.map((g) => ({
      groupId: g.id,
      groupName: g.name,
      totalSpent: g.totalExpenses,
      yourShare: Math.round(g.totalExpenses / (g.members?.length || 1) * 100) / 100,
      balance: 0,
    })),
    totalSpent: mockGroups.reduce((sum, g) => sum + g.totalExpenses, 0),
    totalSettled: mockSettlements.reduce((sum, s) => sum + s.amount, 0),
    pendingSettlements: mockSettlements.length,
  }
}

export const mockService = {
  login: mockLogin,
  register: mockRegister,
  getProfile: mockGetProfile,
  updateProfile: mockUpdateProfile,
  getAllGroups: mockGetAllGroups,
  getGroupById: mockGetGroupById,
  createGroup: mockCreateGroup,
  updateGroup: mockUpdateGroup,
  deleteGroup: mockDeleteGroup,
  addMember: mockAddMember,
  removeMember: mockRemoveMember,
  getExpensesByGroup: mockGetExpensesByGroup,
  createExpense: mockCreateExpense,
  updateExpense: mockUpdateExpense,
  deleteExpense: mockDeleteExpense,
  getBalances: mockGetBalances,
  getOptimizedSettlements: mockGetOptimizedSettlements,
  getSettlementHistory: mockGetSettlementHistory,
  settleDebt: mockSettleDebt,
  cancelSettlement: mockCancelSettlement,
  getSettlementSummary: mockGetSettlementSummary,
  getDashboardStats: mockGetDashboardStats,
  getReports: mockGetReports,
  getAllCategories: mockGetAllCategories,
  getCategoryById: mockGetCategoryById,
  createCategory: mockCreateCategory,
  updateCategory: mockUpdateCategory,
  deleteCategory: mockDeleteCategory,
}
