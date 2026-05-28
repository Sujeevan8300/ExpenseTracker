import { Input } from '@/components/atoms/Input'
import type { UseFormRegisterReturn } from 'react-hook-form'

interface FormFieldProps {
  label: string
  error?: string
  type?: string
  placeholder?: string
  leftIcon?: React.ReactNode
  registration: UseFormRegisterReturn
  disabled?: boolean
}

export function FormField({ label, error, type = 'text', placeholder, leftIcon, registration, disabled }: FormFieldProps) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          className={`block w-full rounded-lg border ${
            error ? 'border-red-500' : 'border-gray-300'
          } bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500 ${
            leftIcon ? 'pl-10' : ''
          }`}
          {...registration}
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
