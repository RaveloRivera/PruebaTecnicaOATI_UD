import type { ReactNode } from 'react'

export type BadgeVariant = 'win' | 'draw' | 'loss' | 'leader' | 'neutral'

const variantClasses: Record<BadgeVariant, string> = {
  win: 'bg-brand-500/15 text-brand-400 border-brand-500/30',
  draw: 'bg-surface-600/30 text-surface-300 border-surface-600/50',
  loss: 'bg-red-500/15 text-red-400 border-red-500/30',
  leader: 'bg-gold-400/15 text-gold-400 border-gold-400/30',
  neutral: 'bg-surface-700 text-surface-300 border-surface-600',
}

interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
