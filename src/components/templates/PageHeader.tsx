import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { Plus } from 'lucide-react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function PageHeader({ title, subtitle, action, className }: PageHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between mb-6', className)}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {action && (
        <Button onClick={action.onClick} leftIcon={<Plus className="h-4 w-4" />}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
