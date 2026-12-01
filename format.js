import { format, formatDistanceToNow } from 'date-fns'

export const formatMoney = (value = 0, options = {}) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2, ...options
}).format(Number(value || 0))

export const formatDate = (value, pattern = 'dd MMM yyyy') => value ? format(new Date(value), pattern) : '—'
export const formatDateTime = (value) => value ? format(new Date(value), 'dd MMM yyyy, hh:mm a') : '—'
export const timeAgo = (value) => value ? formatDistanceToNow(new Date(value), { addSuffix: true }) : '—'
export const firstName = (name = '') => name.trim().split(/\s+/)[0] || 'Partner'
export const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'SL'
export const maskMobile = (value = '') => value.length > 4 ? `${value.slice(0, 2)}••••${value.slice(-4)}` : value
export const maskEmail = (value = '') => {
  const [name = '', domain = ''] = value.split('@')
  return domain ? `${name.slice(0, 2)}•••@${domain}` : value
}
export const maskAccount = (last4 = '') => `•••• •••• ${last4 || '••••'}`
export const titleCase = (value = '') => value.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase())
export const compactId = (value = '') => value ? value.split('-')[0].toUpperCase() : '—'
export const classNames = (...classes) => classes.filter(Boolean).join(' ')
