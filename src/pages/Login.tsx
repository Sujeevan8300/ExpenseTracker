import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { loginSchema, type LoginFormData } from '@/utils/validators'
import { useAuth } from '@/hooks/useAuth'
import { Mail, Lock, ArrowRight } from 'lucide-react'

export function Login() {
  const { login, isLoading } = useAuth()
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginFormData) => login(data)

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-1">Welcome Back</h2>
      <p className="text-sm text-white/50 mb-6">Sign in to manage your expenses</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-white/70">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
            <input
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              className={`w-full rounded-lg border bg-white/10 px-3 py-2.5 pl-10 text-sm text-white placeholder:text-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 ${
                errors.email ? 'border-red-400/70' : 'border-white/20'
              }`}
              {...register('email')}
            />
          </div>
          {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-white/70">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
            <input
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              className={`w-full rounded-lg border bg-white/10 px-3 py-2.5 pl-10 text-sm text-white placeholder:text-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 ${
                errors.password ? 'border-red-400/70' : 'border-white/20'
              }`}
              {...register('password')}
            />
          </div>
          {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
        </div>

        <div className="flex justify-end">
          <button type="button" className="text-xs text-white/40 hover:text-white/70 transition-colors cursor-pointer">
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="relative w-full rounded-lg bg-white/20 backdrop-blur-md border border-white/30 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:bg-white/30 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
        >
          <span className="flex items-center justify-center gap-2">
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Signing in...
              </span>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-white/50">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-white/80 hover:text-white transition-colors">
          Create one
        </Link>
      </p>
    </div>
  )
}
