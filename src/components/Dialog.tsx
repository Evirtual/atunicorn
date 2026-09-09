import { useEffect, type ReactNode } from 'react'

import Button from '@/components/ui/Button'

interface DialogProps {
  onClose: () => void
  label: string
  children: ReactNode
}

export const Dialog = ({ onClose, label, children }: DialogProps) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      aria-label={label}
      aria-modal
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-veil p-5"
      role="dialog"
    >
      <div className="relative my-auto w-full max-w-md rounded-2xl border border-line bg-ground p-4">
        <div className="absolute right-3 top-3 z-10">
          <Button aria-label="Close" icon="times" iconSize={20} onClick={onClose} variant="option" />
        </div>
        {children}
      </div>
    </div>
  )
}

export default Dialog
