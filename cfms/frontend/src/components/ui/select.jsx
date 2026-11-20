import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

export const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select
      className={cn(
        'flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100',
        className
      )}
      ref={ref}
      {...props}
    >
      {children}
    </select>
  )
})
