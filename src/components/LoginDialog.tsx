import { useState } from 'react'

import Dialog from '@/components/Dialog'
import Placeholder from '@/components/Placeholder'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { resetPassword, signIn, signUp } from '@/lib/actions'

interface LoginDialogProps {
  onClose: () => void
}

export const LoginDialog = ({ onClose }: LoginDialogProps) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState(false)

  const isLogin = mode === 'login'

  const submit = async () => {
    setBusy(true)
    const ok = isLogin ? await signIn(email, password) : await signUp(email, password)
    setBusy(false)

    if (!ok) return
    if (isLogin) onClose()
    else {
      setCreated(true)
      setMode('login')
    }
  }

  return (
    <Dialog label={isLogin ? 'Log in' : 'Create an account'} onClose={onClose}>
      {created ? (
        <Placeholder
          action={() => setCreated(false)}
          actionText="Login"
          desc={"We've sent you verification email\nPlease verify and login"}
          logo
          title="Account created"
        />
      ) : busy ? (
        <Placeholder icon="yin-yang" spin title={isLogin ? 'Connecting' : 'Creating profile'} />
      ) : (
        <div className="flex flex-col items-center gap-3 py-6">
          <p className="font-medium text-ink-soft">Welcome @unicorn</p>
          <p className="mb-2 text-center text-ink-soft">
            {isLogin ? 'Please login to your account' : 'We hope you will enjoy your stay'}
          </p>

          <Input
            aria-label="Email address"
            autoComplete="email"
            onChange={event => setEmail(event.target.value)}
            placeholder="Enter your email address"
            type="email"
            value={email}
          />

          <div className="relative w-full">
            <Input
              aria-label="Password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              onChange={event => setPassword(event.target.value)}
              placeholder="Enter your password"
              type={passwordVisible ? 'text' : 'password'}
              value={password}
            />
            <Button
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              className="absolute right-1 top-1/2 -translate-y-1/2"
              icon={passwordVisible ? 'eye' : 'eye-slash'}
              iconSize={22}
              onClick={() => setPasswordVisible(visible => !visible)}
              tone="faint"
            />
          </div>

          <Button
            disabled={!email || !password}
            label={isLogin ? 'Login @unicorn' : 'Join @unicorn'}
            onClick={() => void submit()}
            variant="submit"
          />

          {isLogin && (
            <Button
              className="text-sm underline decoration-line underline-offset-4"
              label="Forgot password? Enter email and press here"
              onClick={() => void resetPassword(email)}
              tone="soft"
              variant="text"
            />
          )}

          <Button
            className="mt-2"
            label={isLogin ? 'Signup @unicorn' : 'Login'}
            onClick={() => setMode(isLogin ? 'signup' : 'login')}
            tone="stop"
            variant="text"
          />
        </div>
      )}
    </Dialog>
  )
}

export default LoginDialog
