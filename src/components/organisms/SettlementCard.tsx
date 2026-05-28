import { Card } from '@/components/atoms/Card'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { formatCurrency } from '@/utils/formatters'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import type { Settlement } from '@/types'

interface SettlementCardProps {
  settlement: Settlement
  onSettle?: () => void
  isSettling?: boolean
}

export function SettlementCard({ settlement, onSettle, isSettling }: SettlementCardProps) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
          <Avatar name={settlement.from.name} avatarUrl={settlement.from.avatar} size="md" />
          <div className="truncate">
            <p className="text-sm font-medium text-gray-900 truncate">{settlement.from.name}</p>
            <p className="text-xs text-gray-500">owes</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <ArrowRight className="h-5 w-5 text-indigo-400 shrink-0" />
          <span className="text-lg font-bold text-indigo-600 whitespace-nowrap">
            {formatCurrency(settlement.amount)}
          </span>
          <ArrowRight className="h-5 w-5 text-indigo-400 shrink-0" />
        </div>

        <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
          <Avatar name={settlement.to.name} avatarUrl={settlement.to.avatar} size="md" />
          <div className="truncate">
            <p className="text-sm font-medium text-gray-900 truncate">{settlement.to.name}</p>
            <p className="text-xs text-gray-500">gets paid</p>
          </div>
        </div>

        {onSettle && (
          <Button
            size="sm"
            onClick={onSettle}
            isLoading={isSettling}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
            className="flex-shrink-0"
          >
            Settle
          </Button>
        )}
      </div>
    </Card>
  )
}
