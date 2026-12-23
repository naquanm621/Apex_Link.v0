import Link from 'next/link'

export function BetaNotice({ className = '' }: { className?: string }) {
  return (
    <p
      className={`rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground ${className}`}
    >
      <span className="font-semibold text-foreground">Beta.</span> ApexLink is
      an early MVP: features may change, data may be reset, and employer
      accounts are reviewed by hand.{' '}
      <Link href="/terms" className="underline underline-offset-2">
        Beta terms
      </Link>
    </p>
  )
}
