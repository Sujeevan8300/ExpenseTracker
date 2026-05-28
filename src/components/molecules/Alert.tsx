import { cn } from '@/utils/cn'
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'

interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  children: React.ReactNode
  onClose?: () => void
  className?: string
}

const config = {
  info: { icon: Info, bg: 'bg-blue-50 border-blue-200', text: 'text-blue-800', iconColor: 'text-blue-500' },
  success: { icon: CheckCircle2, bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800', iconColor: 'text-emerald-500' },
  warning: { icon: AlertTriangle, bg: 'bg-amber-50 border-amber-200', text: 'text-amber-800', iconColor: 'text-amber-500' },
  error: { icon: AlertCircle, bg: 'bg-red-50 border-red-200', text: 'text-red-800', iconColor: 'text-red-500' },
}

export function Alert({ variant = 'info', title, children, onClose, className }: AlertProps) {
  const { icon: Icon, bg, text, iconColor } = config[variant]

  return (
    <div className={cn('rounded-lg border p-4', bg, className)}>
      <div className="flex gap-3">
        <Icon className={cn('h-5 w-5 shrink-0 mt-0.5', iconColor)} />
        <div className={cn('flex-1 text-sm', text)}>
          {title && <p className="font-medium mb-1">{title}</p>}
          <div>{children}</div>
        </div>
        {onClose && (
          <button onClick={onClose} className={cn('shrink-0 rounded-md p-1 transition-colors hover:bg-white/50 cursor-pointer', text)}>
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
