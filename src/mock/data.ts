import type { User, Group, GroupCategory, Expense, SettlementTransaction } from '@/types'

// ── Users ──
export const mockUsers: User[] = [
  {
    id: 'u1',
    name: 'Demo User',
    email: 'demo@expense-tracker.com',
    avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=6366f1&color=fff',
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2025-05-20T10:00:00Z',
  },
  {
    id: 'u2',
    name: 'Alice Sharma',
    email: 'alice@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Alice+Sharma&background=10b981&color=fff',
    createdAt: '2025-01-20T09:00:00Z',
    updatedAt: '2025-05-19T11:00:00Z',
  },
  {
    id: 'u3',
    name: 'Bob Patel',
    email: 'bob@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Bob+Patel&background=f59e0b&color=fff',
    createdAt: '2025-02-01T10:00:00Z',
    updatedAt: '2025-05-18T12:00:00Z',
  },
  {
    id: 'u4',
    name: 'Charlie Singh',
    email: 'charlie@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Charlie+Singh&background=ef4444&color=fff',
    createdAt: '2025-02-10T11:00:00Z',
    updatedAt: '2025-05-17T13:00:00Z',
  },
  {
    id: 'u5',
    name: 'Diana Gupta',
    email: 'diana@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Diana+Gupta&background=8b5cf6&color=fff',
    createdAt: '2025-03-01T12:00:00Z',
    updatedAt: '2025-05-16T14:00:00Z',
  },
  {
    id: 'u6',
    name: 'Ethan Verma',
    email: 'ethan@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Ethan+Verma&background=ec4899&color=fff',
    createdAt: '2025-03-15T13:00:00Z',
    updatedAt: '2025-05-15T15:00:00Z',
  },
  {
    id: 'u7',
    name: 'Priya Kapoor',
    email: 'priya@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Priya+Kapoor&background=14b8a6&color=fff',
    createdAt: '2025-04-01T14:00:00Z',
    updatedAt: '2025-05-14T16:00:00Z',
  },
  {
    id: 'u8',
    name: 'Raj Mehta',
    email: 'raj@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Raj+Mehta&background=f97316&color=fff',
    createdAt: '2025-04-10T15:00:00Z',
    updatedAt: '2025-05-13T17:00:00Z',
  },
]

function getUser(id: string): User {
  return mockUsers.find((u) => u.id === id)!
}

// ── Categories ──
export const mockCategories: GroupCategory[] = [
  { id: 'cat1', name: 'Trip', description: 'Travel and vacation expenses', isActive: true, groupCount: 1, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'cat2', name: 'Utilities', description: 'Rent, electricity, internet, and household bills', isActive: true, groupCount: 1, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'cat3', name: 'Food & Dining', description: 'Restaurants, groceries, and meal expenses', isActive: true, groupCount: 1, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'cat4', name: 'Gifts', description: 'Group gifts, celebrations, and surprises', isActive: true, groupCount: 1, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'cat5', name: 'Entertainment', description: 'Movies, games, and fun activities', isActive: true, groupCount: 0, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'cat6', name: 'Housing', description: 'Shared housing and accommodation costs', isActive: true, groupCount: 0, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
  { id: 'cat7', name: 'Other', description: 'Miscellaneous shared expenses', isActive: true, groupCount: 0, createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
]

// ── Groups ──
export const mockGroups: Group[] = [
  {
    id: 'g1',
    name: 'Goa Trip 2025',
    description: 'Beach vacation with friends',
    imageUrl: 'https://ui-avatars.com/api/?name=Goa+Trip&background=6366f1&color=fff&size=200',
    categoryId: 'cat1',
    adminId: 'u1',
    totalExpenses: 45200,
    createdAt: '2025-03-01T10:00:00Z',
    updatedAt: '2025-05-20T10:00:00Z',
    members: [
      { id: 'gm1', userId: 'u1', groupId: 'g1', role: 'ADMIN', user: getUser('u1'), joinedAt: '2025-03-01T10:00:00Z' },
      { id: 'gm2', userId: 'u2', groupId: 'g1', role: 'MEMBER', user: getUser('u2'), joinedAt: '2025-03-01T10:00:00Z' },
      { id: 'gm3', userId: 'u3', groupId: 'g1', role: 'MEMBER', user: getUser('u3'), joinedAt: '2025-03-01T10:00:00Z' },
      { id: 'gm4', userId: 'u4', groupId: 'g1', role: 'MEMBER', user: getUser('u4'), joinedAt: '2025-03-01T10:00:00Z' },
    ],
  },
  {
    id: 'g2',
    name: 'Apartment Utilities',
    description: 'Monthly rent, electricity, and internet',
    imageUrl: 'https://ui-avatars.com/api/?name=Apartment&background=10b981&color=fff&size=200',
    categoryId: 'cat2',
    adminId: 'u1',
    totalExpenses: 28500,
    createdAt: '2025-01-01T10:00:00Z',
    updatedAt: '2025-05-25T08:00:00Z',
    members: [
      { id: 'gm5', userId: 'u1', groupId: 'g2', role: 'ADMIN', user: getUser('u1'), joinedAt: '2025-01-01T10:00:00Z' },
      { id: 'gm6', userId: 'u5', groupId: 'g2', role: 'MEMBER', user: getUser('u5'), joinedAt: '2025-01-01T10:00:00Z' },
      { id: 'gm7', userId: 'u6', groupId: 'g2', role: 'MEMBER', user: getUser('u6'), joinedAt: '2025-01-01T10:00:00Z' },
    ],
  },
  {
    id: 'g3',
    name: 'Team Lunch Outings',
    description: 'Weekly team lunches every Friday',
    imageUrl: 'https://ui-avatars.com/api/?name=Team+Lunch&background=f59e0b&color=fff&size=200',
    categoryId: 'cat3',
    adminId: 'u7',
    totalExpenses: 8400,
    createdAt: '2025-04-15T10:00:00Z',
    updatedAt: '2025-05-24T12:00:00Z',
    members: [
      { id: 'gm8', userId: 'u7', groupId: 'g3', role: 'ADMIN', user: getUser('u7'), joinedAt: '2025-04-15T10:00:00Z' },
      { id: 'gm9', userId: 'u1', groupId: 'g3', role: 'MEMBER', user: getUser('u1'), joinedAt: '2025-04-15T10:00:00Z' },
      { id: 'gm10', userId: 'u8', groupId: 'g3', role: 'MEMBER', user: getUser('u8'), joinedAt: '2025-04-15T10:00:00Z' },
      { id: 'gm11', userId: 'u2', groupId: 'g3', role: 'MEMBER', user: getUser('u2'), joinedAt: '2025-04-15T10:00:00Z' },
      { id: 'gm12', userId: 'u3', groupId: 'g3', role: 'MEMBER', user: getUser('u3'), joinedAt: '2025-04-15T10:00:00Z' },
    ],
  },
  {
    id: 'g4',
    name: 'Birthday Gift Fund',
    description: 'Pooling money for surprise gifts',
    imageUrl: 'https://ui-avatars.com/api/?name=Gift+Fund&background=ef4444&color=fff&size=200',
    categoryId: 'cat4',
    adminId: 'u4',
    totalExpenses: 6200,
    createdAt: '2025-05-01T10:00:00Z',
    updatedAt: '2025-05-22T16:00:00Z',
    members: [
      { id: 'gm13', userId: 'u4', groupId: 'g4', role: 'ADMIN', user: getUser('u4'), joinedAt: '2025-05-01T10:00:00Z' },
      { id: 'gm14', userId: 'u1', groupId: 'g4', role: 'MEMBER', user: getUser('u1'), joinedAt: '2025-05-01T10:00:00Z' },
      { id: 'gm15', userId: 'u5', groupId: 'g4', role: 'MEMBER', user: getUser('u5'), joinedAt: '2025-05-01T10:00:00Z' },
      { id: 'gm16', userId: 'u7', groupId: 'g4', role: 'MEMBER', user: getUser('u7'), joinedAt: '2025-05-01T10:00:00Z' },
    ],
  },
]

// ── Expenses ──
export const mockExpenses: Expense[] = [
  {
    id: 'e1', groupId: 'g1', payerId: 'u1', payer: getUser('u1'),
    description: 'Hotel booking (3 nights)', amount: 24000, splitType: 'EQUAL', expenseDate: '2025-03-10',
    shares: [
      { id: 'es1', expenseId: 'e1', userId: 'u1', user: getUser('u1'), amount: 6000 },
      { id: 'es2', expenseId: 'e1', userId: 'u2', user: getUser('u2'), amount: 6000 },
      { id: 'es3', expenseId: 'e1', userId: 'u3', user: getUser('u3'), amount: 6000 },
      { id: 'es4', expenseId: 'e1', userId: 'u4', user: getUser('u4'), amount: 6000 },
    ],
    createdAt: '2025-03-10T08:00:00Z', updatedAt: '2025-03-10T08:00:00Z',
  },
  {
    id: 'e2', groupId: 'g1', payerId: 'u2', payer: getUser('u2'),
    description: 'Dinner at Sea View Restaurant', amount: 7200, splitType: 'EQUAL',
    shares: [
      { id: 'es5', expenseId: 'e2', userId: 'u1', user: getUser('u1'), amount: 1800 },
      { id: 'es6', expenseId: 'e2', userId: 'u2', user: getUser('u2'), amount: 1800 },
      { id: 'es7', expenseId: 'e2', userId: 'u3', user: getUser('u3'), amount: 1800 },
      { id: 'es8', expenseId: 'e2', userId: 'u4', user: getUser('u4'), amount: 1800 },
    ],
    createdAt: '2025-03-11T20:00:00Z', updatedAt: '2025-03-11T20:00:00Z',
  },
  {
    id: 'e3', groupId: 'g1', payerId: 'u3', payer: getUser('u3'),
    description: 'Scuba diving session', amount: 8000, splitType: 'EXACT',
    shares: [
      { id: 'es9', expenseId: 'e3', userId: 'u1', user: getUser('u1'), amount: 2000 },
      { id: 'es10', expenseId: 'e3', userId: 'u3', user: getUser('u3'), amount: 4000 },
      { id: 'es11', expenseId: 'e3', userId: 'u4', user: getUser('u4'), amount: 2000 },
    ],
    createdAt: '2025-03-12T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z',
  },
  {
    id: 'e4', groupId: 'g1', payerId: 'u4', payer: getUser('u4'),
    description: 'Cab rentals (2 days)', amount: 6000, splitType: 'EQUAL',
    shares: [
      { id: 'es12', expenseId: 'e4', userId: 'u1', user: getUser('u1'), amount: 1500 },
      { id: 'es13', expenseId: 'e4', userId: 'u2', user: getUser('u2'), amount: 1500 },
      { id: 'es14', expenseId: 'e4', userId: 'u3', user: getUser('u3'), amount: 1500 },
      { id: 'es15', expenseId: 'e4', userId: 'u4', user: getUser('u4'), amount: 1500 },
    ],
    createdAt: '2025-03-13T09:00:00Z', updatedAt: '2025-03-13T09:00:00Z',
  },
  {
    id: 'e5', groupId: 'g2', payerId: 'u1', payer: getUser('u1'),
    description: 'May Rent', amount: 15000, splitType: 'EQUAL',
    shares: [
      { id: 'es16', expenseId: 'e5', userId: 'u1', user: getUser('u1'), amount: 5000 },
      { id: 'es17', expenseId: 'e5', userId: 'u5', user: getUser('u5'), amount: 5000 },
      { id: 'es18', expenseId: 'e5', userId: 'u6', user: getUser('u6'), amount: 5000 },
    ],
    createdAt: '2025-05-01T10:00:00Z', updatedAt: '2025-05-01T10:00:00Z',
  },
  {
    id: 'e6', groupId: 'g2', payerId: 'u5', payer: getUser('u5'),
    description: 'Electricity Bill', amount: 3600, splitType: 'EQUAL',
    shares: [
      { id: 'es19', expenseId: 'e6', userId: 'u1', user: getUser('u1'), amount: 1200 },
      { id: 'es20', expenseId: 'e6', userId: 'u5', user: getUser('u5'), amount: 1200 },
      { id: 'es21', expenseId: 'e6', userId: 'u6', user: getUser('u6'), amount: 1200 },
    ],
    createdAt: '2025-05-05T10:00:00Z', updatedAt: '2025-05-05T10:00:00Z',
  },
  {
    id: 'e7', groupId: 'g2', payerId: 'u1', payer: getUser('u1'),
    description: 'Internet + Netflix', amount: 1800, splitType: 'PERCENTAGE',
    shares: [
      { id: 'es22', expenseId: 'e7', userId: 'u1', user: getUser('u1'), amount: 600, percentage: 33.33 },
      { id: 'es23', expenseId: 'e7', userId: 'u5', user: getUser('u5'), amount: 600, percentage: 33.33 },
      { id: 'es24', expenseId: 'e7', userId: 'u6', user: getUser('u6'), amount: 600, percentage: 33.33 },
    ],
    createdAt: '2025-05-10T10:00:00Z', updatedAt: '2025-05-10T10:00:00Z',
  },
  {
    id: 'e8', groupId: 'g2', payerId: 'u6', payer: getUser('u6'),
    description: 'Groceries', amount: 8100, splitType: 'EQUAL',
    shares: [
      { id: 'es25', expenseId: 'e8', userId: 'u1', user: getUser('u1'), amount: 2700 },
      { id: 'es26', expenseId: 'e8', userId: 'u5', user: getUser('u5'), amount: 2700 },
      { id: 'es27', expenseId: 'e8', userId: 'u6', user: getUser('u6'), amount: 2700 },
    ],
    createdAt: '2025-05-15T10:00:00Z', updatedAt: '2025-05-15T10:00:00Z',
  },
  {
    id: 'e9', groupId: 'g3', payerId: 'u7', payer: getUser('u7'),
    description: 'Pizza Paradise - Team Lunch', amount: 2500, splitType: 'EQUAL',
    shares: [
      { id: 'es28', expenseId: 'e9', userId: 'u7', user: getUser('u7'), amount: 500 },
      { id: 'es29', expenseId: 'e9', userId: 'u1', user: getUser('u1'), amount: 500 },
      { id: 'es30', expenseId: 'e9', userId: 'u8', user: getUser('u8'), amount: 500 },
      { id: 'es31', expenseId: 'e9', userId: 'u2', user: getUser('u2'), amount: 500 },
      { id: 'es32', expenseId: 'e9', userId: 'u3', user: getUser('u3'), amount: 500 },
    ],
    createdAt: '2025-04-18T12:30:00Z', updatedAt: '2025-04-18T12:30:00Z',
  },
  {
    id: 'e10', groupId: 'g3', payerId: 'u1', payer: getUser('u1'),
    description: 'Sushi House - Team Lunch', amount: 3200, splitType: 'EQUAL',
    shares: [
      { id: 'es33', expenseId: 'e10', userId: 'u7', user: getUser('u7'), amount: 640 },
      { id: 'es34', expenseId: 'e10', userId: 'u1', user: getUser('u1'), amount: 640 },
      { id: 'es35', expenseId: 'e10', userId: 'u8', user: getUser('u8'), amount: 640 },
      { id: 'es36', expenseId: 'e10', userId: 'u2', user: getUser('u2'), amount: 640 },
      { id: 'es37', expenseId: 'e10', userId: 'u3', user: getUser('u3'), amount: 640 },
    ],
    createdAt: '2025-04-25T12:30:00Z', updatedAt: '2025-04-25T12:30:00Z',
  },
  {
    id: 'e11', groupId: 'g3', payerId: 'u2', payer: getUser('u2'),
    description: 'BBQ Nation - Team Lunch', amount: 2700, splitType: 'EQUAL',
    shares: [
      { id: 'es38', expenseId: 'e11', userId: 'u7', user: getUser('u7'), amount: 540 },
      { id: 'es39', expenseId: 'e11', userId: 'u1', user: getUser('u1'), amount: 540 },
      { id: 'es40', expenseId: 'e11', userId: 'u8', user: getUser('u8'), amount: 540 },
      { id: 'es41', expenseId: 'e11', userId: 'u2', user: getUser('u2'), amount: 540 },
      { id: 'es42', expenseId: 'e11', userId: 'u3', user: getUser('u3'), amount: 540 },
    ],
    createdAt: '2025-05-02T12:30:00Z', updatedAt: '2025-05-02T12:30:00Z',
  },
  {
    id: 'e12', groupId: 'g4', payerId: 'u4', payer: getUser('u4'),
    description: 'Birthday Gift for Raj', amount: 3500, splitType: 'EQUAL',
    shares: [
      { id: 'es43', expenseId: 'e12', userId: 'u4', user: getUser('u4'), amount: 875 },
      { id: 'es44', expenseId: 'e12', userId: 'u1', user: getUser('u1'), amount: 875 },
      { id: 'es45', expenseId: 'e12', userId: 'u5', user: getUser('u5'), amount: 875 },
      { id: 'es46', expenseId: 'e12', userId: 'u7', user: getUser('u7'), amount: 875 },
    ],
    createdAt: '2025-05-10T14:00:00Z', updatedAt: '2025-05-10T14:00:00Z',
  },
  {
    id: 'e13', groupId: 'g4', payerId: 'u1', payer: getUser('u1'),
    description: 'Birthday Cake & Decoration', amount: 1500, splitType: 'EXACT',
    shares: [
      { id: 'es47', expenseId: 'e13', userId: 'u1', user: getUser('u1'), amount: 500 },
      { id: 'es48', expenseId: 'e13', userId: 'u4', user: getUser('u4'), amount: 500 },
      { id: 'es49', expenseId: 'e13', userId: 'u5', user: getUser('u5'), amount: 250 },
      { id: 'es50', expenseId: 'e13', userId: 'u7', user: getUser('u7'), amount: 250 },
    ],
    createdAt: '2025-05-15T16:00:00Z', updatedAt: '2025-05-15T16:00:00Z',
  },
  {
    id: 'e14', groupId: 'g4', payerId: 'u7', payer: getUser('u7'),
    description: 'Gift Wrapping & Card', amount: 1200, splitType: 'EQUAL',
    shares: [
      { id: 'es51', expenseId: 'e14', userId: 'u4', user: getUser('u4'), amount: 300 },
      { id: 'es52', expenseId: 'e14', userId: 'u1', user: getUser('u1'), amount: 300 },
      { id: 'es53', expenseId: 'e14', userId: 'u5', user: getUser('u5'), amount: 300 },
      { id: 'es54', expenseId: 'e14', userId: 'u7', user: getUser('u7'), amount: 300 },
    ],
    createdAt: '2025-05-18T12:00:00Z', updatedAt: '2025-05-18T12:00:00Z',
  },
]

// ── Settlement Transactions ──
export const mockSettlements: SettlementTransaction[] = [
  {
    id: 'st1',
    groupId: 'g1',
    fromUserId: 'u3',
    toUserId: 'u1',
    fromUser: getUser('u3'),
    toUser: getUser('u1'),
    amount: 1500,
    status: 'completed',
    settledAt: '2025-03-20T10:00:00Z',
  },
  {
    id: 'st2',
    groupId: 'g2',
    fromUserId: 'u6',
    toUserId: 'u1',
    fromUser: getUser('u6'),
    toUser: getUser('u1'),
    amount: 2300,
    status: 'completed',
    settledAt: '2025-05-20T10:00:00Z',
  },
  {
    id: 'st3',
    groupId: 'g1',
    fromUserId: 'u2',
    toUserId: 'u1',
    fromUser: getUser('u2'),
    toUser: getUser('u1'),
    amount: 800,
    status: 'pending',
    settledAt: '2025-05-25T14:00:00Z',
  },
  {
    id: 'st4',
    groupId: 'g3',
    fromUserId: 'u7',
    toUserId: 'u1',
    fromUser: getUser('u7'),
    toUser: getUser('u1'),
    amount: 1280,
    status: 'pending',
    settledAt: '2025-05-26T09:30:00Z',
  },
  {
    id: 'st5',
    groupId: 'g1',
    fromUserId: 'u1',
    toUserId: 'u4',
    fromUser: getUser('u1'),
    toUser: getUser('u4'),
    amount: 500,
    status: 'cancelled',
    settledAt: '2025-05-22T11:00:00Z',
    cancelledAt: '2025-05-23T10:00:00Z',
    cancelledBy: 'u1',
  },
]
