import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { registerSchema, type RegisterFormData } from '@/utils/validators'
import { useAuth } from '@/hooks/useAuth'
import { Mail, Lock, User, ArrowRight } from 'lucide-react'

export function Register() {
  const { register: handleRegister, isLoading } = useAuth()
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = (data: RegisterFormData) => handleRegister(data)

  return (
    <div>
      <h2 className="text-xl font-semibold text-white mb-1">Create your account</h2>
      <p className="text-sm text-white/50 mb-6">Join the expense tracking ecosystem</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-white/70">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
            <input
              type="text"
              placeholder="John Doe"
              autoComplete="name"
              className={`w-full rounded-lg border bg-white/10 px-3 py-2.5 pl-10 text-sm text-white placeholder:text-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 ${
                errors.name ? 'border-red-400/70' : 'border-white/20'
              }`}
              {...register('name')}
            />
          </div>
          {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
        </div>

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
              placeholder="Create a password"
              autoComplete="new-password"
              className={`w-full rounded-lg border bg-white/10 px-3 py-2.5 pl-10 text-sm text-white placeholder:text-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 ${
                errors.password ? 'border-red-400/70' : 'border-white/20'
              }`}
              {...register('password')}
            />
          </div>
          {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-white/70">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
            <input
              type="password"
              placeholder="Confirm your password"
              autoComplete="new-password"
              className={`w-full rounded-lg border bg-white/10 px-3 py-2.5 pl-10 text-sm text-white placeholder:text-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 ${
                errors.confirmPassword ? 'border-red-400/70' : 'border-white/20'
              }`}
              {...register('confirmPassword')}
            />
          </div>
          {errors.confirmPassword && <p className="text-xs text-red-400">{errors.confirmPassword.message}</p>}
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
                Creating account...
              </span>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-white/50">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-white/80 hover:text-white transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  )
}
