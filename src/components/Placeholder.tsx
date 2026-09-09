import type { ReactNode } from 'react'

import Button from '@/components/ui/Button'
import Icon, { type IconName } from '@/components/ui/Icon'

interface PlaceholderProps {
  icon?: IconName
  spin?: boolean
  title?: string
  desc?: string
  logo?: boolean
  action?: () => void
  actionText?: string
  actionDisabled?: boolean
  compact?: boolean
  children?: ReactNode
}

export const Placeholder = ({
  icon,
  spin,
  title,
  desc,
  logo,
  action,
  actionText,
  actionDisabled,
  compact,
  children
}: PlaceholderProps) => (
  <div className="flex size-full flex-col items-center justify-center gap-3 p-5 text-center">
    {logo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt="" className="size-40 rounded-full object-cover" src="/static/unilogo.gif" />
    ) : (
      icon && (
        <span className="text-ink-faint">
          <Icon name={icon} size={compact ? 40 : 120} spin={spin} />
        </span>
      )
    )}

    {title && <p className="text-lg font-medium text-ink">{title}</p>}
    {desc && <p className="max-w-sm whitespace-pre-line text-ink-soft">{desc}</p>}
    {children}

    {action && actionText && (
      <Button
        className="mt-2"
        disabled={actionDisabled}
        label={actionText}
        onClick={action}
        tone="go"
        variant="text"
      />
    )}
  </div>
)

export default Placeholder
