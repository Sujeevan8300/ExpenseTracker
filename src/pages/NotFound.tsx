import { Button } from '@/components/atoms/Button'
import { useNavigate } from 'react-router-dom'
import { Home } from 'lucide-react'

export function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-indigo-600">404</h1>
        <p className="text-xl text-gray-600 mt-4 mb-2">Page not found</p>
        <p className="text-gray-500 mb-8">The page you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/dashboard')} leftIcon={<Home className="h-4 w-4" />}>
          Go Home
        </Button>
      </div>
    </div>
  )
}
