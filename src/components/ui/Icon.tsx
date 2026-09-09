import * as Icons from '@phosphor-icons/react'
import type { IconWeight } from '@phosphor-icons/react'

/** The names the app uses, mapped to Phosphor's. */
const ICONS = {
  'arrow-circle-left': Icons.ArrowCircleLeft,
  'arrow-circle-up': Icons.ArrowCircleUp,
  camera: Icons.Camera,
  'check-circle': Icons.CheckCircle,
  circle: Icons.Circle,
  eye: Icons.Eye,
  'eye-slash': Icons.EyeSlash,
  home: Icons.House,
  'image-polaroid': Icons.ImageSquare,
  'info-circle': Icons.Info,
  moon: Icons.Moon,
  pencil: Icons.Pencil,
  'plus-circle': Icons.PlusCircle,
  'power-off': Icons.Power,
  recycle: Icons.Recycle,
  save: Icons.FloppyDisk,
  search: Icons.MagnifyingGlass,
  sun: Icons.Sun,
  times: Icons.X,
  'times-circle': Icons.XCircle,
  'user-circle': Icons.UserCircle,
  'yin-yang': Icons.YinYang
} as const

export type IconName = keyof typeof ICONS

interface IconProps {
  name: IconName
  size?: number
  weight?: IconWeight
  spin?: boolean
  className?: string
}

/**
 * Colour comes from `currentColor`, so an icon is whatever colour its container
 * is. That is what keeps icons readable in both themes without any JS.
 */
export const Icon = ({ name, size = 30, weight = 'regular', spin, className }: IconProps) => {
  const Glyph = ICONS[name]

  return (
    <Glyph
      aria-hidden
      className={[spin ? 'ac-spin' : '', className].filter(Boolean).join(' ') || undefined}
      color="currentColor"
      size={size}
      weight={weight}
    />
  )
}

export default Icon
