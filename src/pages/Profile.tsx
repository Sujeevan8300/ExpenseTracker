import { useState } from 'react'
import { Card, CardContent } from '@/components/atoms/Card'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Avatar } from '@/components/atoms/Avatar'
import { useAuthStore } from '@/stores/authStore'
import { authService } from '@/services/authService'
import { PageHeader } from '@/components/templates/PageHeader'
import { formatDate } from '@/utils/formatters'
import { User, Mail, Calendar, Save, Image } from 'lucide-react'
import toast from 'react-hot-toast'

export function Profile() {
  const { user, loadUser } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '')

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Name is required')
      return
    }
    setSaving(true)
    try {
      await authService.updateProfile({ name, avatar: avatarUrl || undefined })
      await loadUser()
      setEditing(false)
      toast.success('Profile updated')
    } catch {
      toast.error('Failed to update profile')
    }
    setSaving(false)
  }

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader title="Profile" subtitle="Manage your account information" />

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center mb-6">
            <Avatar name={user.name} avatarUrl={editing ? avatarUrl || undefined : user.avatar} size="xl" />
            {editing ? (
              <div className="mt-4 w-full max-w-xs space-y-3">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  label="Full Name"
                  leftIcon={<User className="h-4 w-4" />}
                />
                <Input
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  label="Avatar URL"
                  placeholder="https://example.com/avatar.jpg"
                  leftIcon={<Image className="h-4 w-4" />}
                />
                {avatarUrl && (
                  <div className="flex items-center gap-2">
                    <img
                      src={avatarUrl}
                      alt="Preview"
                      className="h-8 w-8 rounded-full object-cover border border-gray-200"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                    <button
                      onClick={() => setAvatarUrl('')}
                      className="text-xs text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center mt-4">
                <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Email:</span>
              <span className="text-gray-900">{user.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Joined:</span>
              <span className="text-gray-900">{formatDate(user.createdAt)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
            {editing ? (
              <>
                <Button variant="ghost" onClick={() => { setEditing(false); setName(user.name); setAvatarUrl(user.avatar || '') }}>
                  Cancel
                </Button>
                <Button onClick={handleSave} isLoading={saving} leftIcon={<Save className="h-4 w-4" />}>
                  Save Changes
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setEditing(true)} leftIcon={<User className="h-4 w-4" />}>
                Edit Profile
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
