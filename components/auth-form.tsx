'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { BetaNotice } from '@/components/beta-notice'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'candidate' | 'employer'>('candidate')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isSignUp = mode === 'sign-up'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = isSignUp
      ? await authClient.signUp.email({
          email,
          password,
          name,
          role,
          // Where the emailed verification link lands employers afterwards.
          callbackURL: role === 'employer' ? '/employer' : '/',
        })
      : await authClient.signIn.email({ email, password })

    setLoading(false)

    if (error) {
      setError(error.message ?? 'Something went wrong')
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <main className="min-h-svh bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-sm p-6">
        <div className="mb-6">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-widest text-primary"
          >
            ApexLink
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {isSignUp ? 'Create an account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isSignUp
              ? 'Start your sponsored pathway or build your talent pipeline'
              : 'Sign in to your account to continue'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp && (
            <>
              <div className="flex flex-col gap-2">
                <Label>I am a</Label>
                <RadioGroup
                  value={role}
                  onValueChange={(v) => setRole(v as 'candidate' | 'employer')}
                  className="grid grid-cols-2 gap-2"
                >
                  <Label
                    htmlFor="role-candidate"
                    className={`flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm ${
                      role === 'candidate'
                        ? 'border-primary bg-primary/10'
                        : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value="candidate" id="role-candidate" />
                    Candidate
                  </Label>
                  <Label
                    htmlFor="role-employer"
                    className={`flex cursor-pointer items-center gap-2 rounded-md border p-3 text-sm ${
                      role === 'employer'
                        ? 'border-primary bg-primary/10'
                        : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value="employer" id="role-employer" />
                    Employer
                  </Label>
                </RadioGroup>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">
                  {role === 'employer' ? 'Company name' : 'Full name'}
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
            </>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">
              {isSignUp && role === 'employer' ? 'Work email' : 'Email'}
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              aria-describedby={
                isSignUp && role === 'employer' ? 'email-hint' : undefined
              }
            />
            {isSignUp && role === 'employer' && (
              <p id="email-hint" className="text-xs text-muted-foreground">
                Use your company address. During the beta, employer accounts
                are reviewed before cohorts and applicant data unlock.
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading
              ? 'Please wait...'
              : isSignUp
                ? 'Create account'
                : 'Sign in'}
          </Button>
        </form>

        {isSignUp && <BetaNotice className="mt-4" />}

        <p className="text-sm text-muted-foreground text-center mt-6">
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <Link
            href={isSignUp ? '/sign-in' : '/sign-up'}
            className="text-foreground font-medium underline-offset-4 hover:underline"
          >
            {isSignUp ? 'Sign in' : 'Sign up'}
          </Link>
        </p>
      </Card>
    </main>
  )
}
