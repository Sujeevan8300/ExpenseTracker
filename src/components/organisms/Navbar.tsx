import { useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { useAuthStore } from '@/stores/authStore'
import { Avatar } from '@/components/atoms/Avatar'
import {
  LayoutDashboard,
  Users,
  Receipt,
  Handshake,
  BarChart3,
  UserCircle,
  Bell,
  LogOut,
  ChevronDown,
  LayoutGrid,
} from 'lucide-react'

const groupsChildren = [
  { to: '/groups', icon: Users, label: 'Groups' },
  { to: '/categories', icon: LayoutGrid, label: 'Categories' },
]

type NavItem =
  | { to: string; icon: React.ComponentType<{ className?: string }>; label: string }
  | { label: string; icon: React.ComponentType<{ className?: string }>; children: typeof groupsChildren }

const navItems: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { label: 'Groups', icon: Users, children: groupsChildren },
  { to: '/expenses', icon: Receipt, label: 'Expenses' },
  { to: '/settlements', icon: Handshake, label: 'Settlements' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/profile', icon: UserCircle, label: 'Profile' },
]

function hasChildren(item: NavItem): item is { label: string; icon: React.ComponentType<{ className?: string }>; children: typeof groupsChildren } {
  return 'children' in item
}

export function Navbar() {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showGroupsDropdown, setShowGroupsDropdown] = useState(false)
  const groupsTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const handleGroupsEnter = () => {
    if (groupsTimer.current) clearTimeout(groupsTimer.current)
    setShowGroupsDropdown(true)
  }

  const handleGroupsLeave = () => {
    groupsTimer.current = setTimeout(() => setShowGroupsDropdown(false), 150)
  }

  const isGroupsActive = groupsChildren.some((c) => location.pathname.startsWith(c.to))

  return (
    <nav className="sticky top-0 z-30 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">E</span>
          </div>
          <span className="text-lg font-semibold text-gray-900 hidden sm:block">ExpenseTracker</span>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            if (!hasChildren(item)) {
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              )
            }
            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={handleGroupsEnter}
                onMouseLeave={handleGroupsLeave}
              >
                <button
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                    isGroupsActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </button>

                {showGroupsDropdown && (
                  <div className="absolute top-full left-0 translate-y-1 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          )
                        }
                      >
                        <child.icon className="h-4 w-4" />
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Mobile Nav Links */}
        <div className="flex lg:hidden items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            if (hasChildren(item)) {
              return item.children.map((child) => (
                <NavLink
                  key={child.to}
                  to={child.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    )
                  }
                >
                  <child.icon className="h-3.5 w-3.5" />
                  {child.label}
                </NavLink>
              ))
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  )
                }
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </NavLink>
            )
          })}
        </div>

        {/* Right side: Notification + User */}
        <div className="flex items-center gap-2 shrink-0">
          <button className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors relative cursor-pointer">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <Avatar name={user?.name || 'User'} avatarUrl={user?.avatar} size="sm" />
              <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name}</span>
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-20">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                  <NavLink
                    to="/profile"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <UserCircle className="h-4 w-4" />
                    Profile
                  </NavLink>
                  <button
                    onClick={() => { logout(); setShowUserMenu(false) }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
