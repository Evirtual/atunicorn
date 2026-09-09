import type { ButtonHTMLAttributes, ReactNode } from 'react'

import Icon, { type IconName } from './Icon'

type Variant = 'plain' | 'submit' | 'option' | 'text'

const VARIANTS: Record<Variant, string> = {
  plain: 'text-ink',
  submit: 'w-full rounded-2xl bg-go px-4 py-2.5 font-medium text-white',
  option: 'size-9 rounded-full border-2 border-ink bg-surface/80 text-ink backdrop-blur',
  text: 'px-2 font-medium text-ink'
}

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: Variant
  icon?: IconName
  iconSize?: number
  iconWeight?: 'regular' | 'fill'
  spin?: boolean
  label?: string
  tone?: 'ink' | 'soft' | 'go' | 'stop' | 'faint'
  className?: string
  children?: ReactNode
}

const TONES = {
  ink: 'text-ink',
  soft: 'text-ink-soft',
  go: 'text-go',
  stop: 'text-stop',
  faint: 'text-ink-faint'
} as const

export const Button = ({
  variant = 'plain',
  icon,
  iconSize = 30,
  iconWeight = 'regular',
  spin,
  label,
  tone = 'ink',
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) => (
  <button
    className={[
      'inline-flex cursor-pointer items-center justify-center gap-2 transition-opacity',
      'disabled:cursor-not-allowed disabled:opacity-25',
      variant === 'submit' ? '' : TONES[tone],
      VARIANTS[variant],
      className
    ]
      .filter(Boolean)
      .join(' ')}
    disabled={disabled}
    type="button"
    {...rest}
  >
    {icon && <Icon name={icon} size={iconSize} spin={spin} weight={iconWeight} />}
    {label && <span className="truncate">{label}</span>}
    {children}
  </button>
)

export default Button
