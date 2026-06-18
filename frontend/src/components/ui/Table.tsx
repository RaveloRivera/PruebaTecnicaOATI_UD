import type { ComponentType, HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'

export function Table({ className = '', ...props }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-surface-700">
      <table className={`w-full text-left text-sm ${className}`} {...props} />
    </div>
  )
}

export function TableHeader({ className = '', ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={`bg-surface-800 ${className}`} {...props} />
}

export function TableBody({ className = '', ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={`divide-y divide-surface-700 ${className}`} {...props} />
}

export function TableRow({ className = '', ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={`transition-colors hover:bg-surface-800/60 ${className}`} {...props} />
}

export function TableHead({ className = '', ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400 ${className}`}
      {...props}
    />
  )
}

export function TableCell({ className = '', ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={`px-4 py-3 text-surface-200 ${className}`} {...props} />
}

interface TableEmptyStateProps {
  colSpan: number
  message: string
  icon?: ComponentType<{ className?: string }>
}

export function TableEmptyState({ colSpan, message, icon: Icon }: TableEmptyStateProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-surface-400">
        <div className="flex flex-col items-center gap-2">
          {Icon && <Icon className="h-8 w-8 text-surface-600" />}
          {message}
        </div>
      </td>
    </tr>
  )
}
