import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

const base =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-ink ' +
  'placeholder:text-ink-faint focus:border-go focus:outline-none'

type InputProps = InputHTMLAttributes<HTMLInputElement>

export const Input = ({ className, ...rest }: InputProps) => (
  <input className={[base, 'h-11 text-center', className].filter(Boolean).join(' ')} {...rest} />
)

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement>

export const TextArea = ({ className, rows = 3, ...rest }: TextAreaProps) => (
  <textarea
    className={[base, 'resize-y text-left', className].filter(Boolean).join(' ')}
    rows={rows}
    {...rest}
  />
)

export default Input
