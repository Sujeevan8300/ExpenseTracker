export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  categoryId: string;
  category?: GroupCategory;
  adminId: string;
  admin?: User;
  members: GroupMember[];
  totalExpenses: number;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GroupCategory {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  groupCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGroupPayload {
  name: string;
  description?: string;
  imageUrl?: string;
  categoryId: string;
  memberIds?: string[];
}

export interface GroupMember {
  id: string;
  userId: string;
  groupId: string;
  user: User;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
}

export interface Expense {
  id: string;
  groupId: string;
  payerId: string;
  payer: User;
  description: string;
  amount: number;
  splitType: SplitType;
  shares: ExpenseShare[];
  expenseDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type SplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE';

export interface ExpenseShare {
  id: string;
  expenseId: string;
  userId: string;
  user: User;
  amount: number;
  percentage?: number;
}

export interface CreateExpensePayload {
  groupId: string;
  payerId: string;
  description: string;
  amount: number;
  splitType: SplitType;
  expenseDate?: string;
  shares: {
    userId: string;
    amount?: number;
    percentage?: number;
  }[];
}

export interface UpdateExpensePayload {
  description?: string;
  amount?: number;
  payerId?: string;
  splitType?: SplitType;
  expenseDate?: string;
  shares?: {
    userId: string;
    amount?: number;
    percentage?: number;
  }[];
}

export interface Balance {
  userId: string;
  user: User;
  paid: number;
  share: number;
  net: number;
}

export interface Settlement {
  from: User;
  to: User;
  amount: number;
}

export interface SettlementTransaction {
  id: string;
  groupId: string;
  fromUserId: string;
  toUserId: string;
  fromUser: User;
  toUser: User;
  amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  settledAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
}

export interface SettleDebtPayload {
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export interface CancelSettlementPayload {
  settlementId: string;
  cancelledBy: string;
}

export interface SettlementSummary {
  totalPending: number;
  totalCleared: number;
  totalOutstanding: number;
  pendingCount: number;
  completedCount: number;
  cancelledCount: number;
}

export interface GroupSummary {
  group: Group;
  totalExpenses: number;
  memberCount: number;
  yourBalance: number;
  recentExpenses: Expense[];
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface DashboardStats {
  totalGroups: number;
  totalExpenses: number;
  totalPaid: number;
  totalOwed: number;
  totalDebt: number;
  netBalance: number;
  recentActivity: ActivityItem[];
  balances: Balance[];
  groupSummaries: DashboardGroupSummary[];
  settlementSummary: {
    totalPending: number;
    totalCleared: number;
    pendingCount: number;
    completedCount: number;
    recentSettlements: SettlementTransaction[];
  };
  expenseBreakdown: { groupName: string; total: number; count: number }[];
  monthlyTotals: { month: string; total: number }[];
  insights: {
    highestSpendingGroup: { name: string; total: number } | null;
    highestContributor: { name: string; total: number } | null;
    mostActiveGroup: { name: string; count: number } | null;
  };
}

export interface DashboardGroupSummary {
  groupId: string;
  groupName: string;
  imageUrl?: string;
  totalExpenses: number;
  memberCount: number;
  yourBalance: number;
  recentExpenses: Expense[];
}

export interface ActivityItem {
  id: string;
  type: 'expense' | 'settlement' | 'member_added' | 'member_removed';
  description: string;
  amount?: number;
  user: string;
  groupName?: string;
  timestamp: string;
}

export interface ReportData {
  groupWise: {
    groupId: string;
    groupName: string;
    totalSpent: number;
    yourShare: number;
    balance: number;
  }[];
  totalSpent: number;
  totalSettled: number;
  pendingSettlements: number;
}
