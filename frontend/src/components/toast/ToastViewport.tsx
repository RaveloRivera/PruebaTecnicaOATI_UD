import { CheckCircle2, Info, XCircle } from 'lucide-react'
import type { ToastVariant } from './toast-context'
import { useToast } from './useToast'

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-brand-500/40 bg-surface-800 text-brand-300',
  error: 'border-red-500/40 bg-surface-800 text-red-300',
  info: 'border-surface-600 bg-surface-800 text-surface-200',
}

const variantIcons: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

export function ToastViewport() {
  const { toasts, dismissToast } = useToast()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = variantIcons[toast.variant]
        return (
          <div
            key={toast.id}
            role="status"
            onClick={() => dismissToast(toast.id)}
            className={`flex min-w-64 cursor-pointer items-start gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-lg ${variantStyles[toast.variant]}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
        )
      })}
    </div>
  )
}
