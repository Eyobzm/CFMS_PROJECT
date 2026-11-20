import { cn } from '@/lib/utils'
import { COMPANY } from '@/lib/constants'

/**
 * Company brand mark — Abraham Mulugeta Excavation and Machinery Rent
 * variant="inverted" for dark sidebar / footer backgrounds
 */
export default function Logo({ className, showText = true, size = 'md', variant = 'default' }) {
  const sizes = {
    sm: { icon: 'h-8 w-8', text: 'text-base', sub: 'text-[10px]' },
    md: { icon: 'h-10 w-10', text: 'text-lg', sub: 'text-xs' },
    lg: { icon: 'h-12 w-12', text: 'text-xl', sub: 'text-sm' },
  }
  const s = sizes[size] || sizes.md
  const inverted = variant === 'inverted'

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <svg
        viewBox="0 0 48 48"
        className={cn(s.icon, 'shrink-0')}
        aria-label={`${COMPANY.shortName} logo`}
      >
        <rect width="48" height="48" rx="10" fill={inverted ? '#2E75B6' : '#1F4E79'} />
        <path d="M8 34 L16 18 L24 26 L32 14 L40 34 Z" fill="#F59E0B" opacity="0.95" />
        <rect x="14" y="30" width="20" height="6" rx="1" fill={inverted ? '#1F4E79' : '#2E75B6'} />
        <circle cx="17" cy="36" r="2.5" fill="#E2E8F0" />
        <circle cx="31" cy="36" r="2.5" fill="#E2E8F0" />
        <path d="M22 10 L26 10 L24 16 Z" fill="#F59E0B" />
      </svg>
      {showText && (
        <div className="leading-tight">
          <p
            className={cn(
              'font-bold tracking-tight',
              s.text,
              inverted ? 'text-white' : 'text-primary dark:text-slate-100'
            )}
          >
            {COMPANY.shortName}
          </p>
          <p
            className={cn(
              'font-medium',
              s.sub,
              inverted ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'
            )}
          >
            {COMPANY.brandSubtitle}
          </p>
        </div>
      )}
    </div>
  )
}
