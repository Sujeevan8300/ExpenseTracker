export const SPLIT_TYPES = [
  { value: 'EQUAL', label: 'Equal Split' },
  { value: 'EXACT', label: 'Exact Amount' },
  { value: 'PERCENTAGE', label: 'Percentage Split' },
] as const

export const CURRENCY_SYMBOL = '₹'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'
