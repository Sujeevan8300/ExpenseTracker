import { cn } from '@/utils/cn'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string
  icon: React.ReactNode
  trend?: number
  variant?: 'default' | 'success' | 'danger' | 'warning'
}

const variantStyles = {
  default: 'bg-white border-gray-200',
  success: 'bg-emerald-50 border-emerald-200',
  danger: 'bg-red-50 border-red-200',
  warning: 'bg-amber-50 border-amber-200',
}

const iconStyles = {
  default: 'bg-indigo-100 text-indigo-600',
  success: 'bg-emerald-100 text-emerald-600',
  danger: 'bg-red-100 text-red-600',
  warning: 'bg-amber-100 text-amber-600',
}

export function StatsCard({ title, value, icon, trend, variant = 'default' }: StatsCardProps) {
  return (
    <div className={cn('rounded-xl border p-5 shadow-sm transition-shadow hover:shadow-md', variantStyles[variant])}>
      <div className="flex items-center justify-between">
        <div className={cn('rounded-lg p-2.5', iconStyles[variant])}>
          {icon}
        </div>
      </div>
      <p className="mt-3 text-sm font-medium text-gray-500">{title}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {trend !== undefined && trend !== 0 && (
          <span className={cn(
            'inline-flex items-center text-xs font-medium',
            trend > 0 ? 'text-emerald-600' : 'text-red-600'
          )}>
            {trend > 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  )
}
