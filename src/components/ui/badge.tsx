import * as React from 'react'
import { cn, getStatusColor } from '@/lib/utils'

export function Badge({ className, status, children, ...props }: React.HTMLAttributes<HTMLSpanElement> & { status?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        status ? getStatusColor(status) : 'bg-gray-100 text-gray-800',
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}