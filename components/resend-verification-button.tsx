'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'

export function ResendVerificationButton({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>(
    'idle',
  )

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        disabled={state === 'sending'}
        onClick={async () => {
          setState('sending')
          const { error } = await authClient.sendVerificationEmail({
            email,
            callbackURL: '/employer',
          })
          setState(error ? 'error' : 'sent')
        }}
      >
        {state === 'sending' ? 'Sending...' : 'Resend verification email'}
      </Button>
      <p className="text-xs text-muted-foreground" role="status">
        {state === 'sent' && 'Sent. Check your inbox (and spam folder).'}
        {state === 'error' && 'Could not send right now. Try again shortly.'}
      </p>
    </div>
  )
}
