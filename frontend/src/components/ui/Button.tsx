import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Loader2 } from 'lucide-react'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  isLoading?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-600 hover:shadow-[0_0_20px_-2px_rgba(16,185,129,0.55)] focus-visible:outline-brand-400',
  secondary:
    'bg-surface-700 text-surface-100 border border-surface-600 hover:bg-surface-600 focus-visible:outline-surface-400',
  danger:
    'bg-red-600 text-white hover:bg-red-700 hover:shadow-[0_0_20px_-2px_rgba(220,38,38,0.5)] focus-visible:outline-red-400',
  ghost:
    'bg-transparent text-surface-300 hover:bg-surface-800 hover:text-surface-100 focus-visible:outline-surface-400',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', isLoading = false, disabled, className = '', children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  ),
)
Button.displayName = 'Button'
