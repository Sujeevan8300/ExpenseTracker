import { Card } from '@/components/atoms/Card'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { formatCurrency } from '@/utils/formatters'
import { Users, ArrowRight } from 'lucide-react'
import type { Group } from '@/types'
import { useNavigate } from 'react-router-dom'

interface GroupCardProps {
  group: Group
}

export function GroupCard({ group }: GroupCardProps) {
  const navigate = useNavigate()

  return (
    <Card
      hover
      onClick={() => navigate(`/groups/${group.id}`)}
      className="p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Avatar name={group.name} avatarUrl={group.imageUrl} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900">{group.name}</h3>
              {group.category && <Badge variant="info">{group.category.name}</Badge>}
            </div>
            {group.description && (
              <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{group.description}</p>
            )}
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-gray-300" />
      </div>

      <div className="flex items-center gap-4 text-sm text-gray-500 mt-4 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1.5">
          <Users className="h-4 w-4" />
          <span>{group.members?.length || 0} members</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-gray-900">{formatCurrency(group.totalExpenses || 0)}</span>
          <span>total</span>
        </div>
      </div>

      {group.members && group.members.length > 0 && (
        <div className="flex items-center mt-3 -space-x-2">
          {group.members.slice(0, 5).map((member) => (
            <Avatar
              key={member.userId}
              name={member.user.name}
              size="sm"
              className="ring-2 ring-white"
            />
          ))}
          {group.members.length > 5 && (
            <span className="ml-2 text-xs text-gray-500">+{group.members.length - 5} more</span>
          )}
        </div>
      )}
    </Card>
  )
}
