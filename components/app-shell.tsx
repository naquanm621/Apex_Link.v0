import Link from 'next/link'
import type { SessionUser } from '@/lib/session'
import { db } from '@/lib/db'
import { notification } from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { SignOutButton } from '@/components/sign-out-button'
import { NotificationsMenu } from '@/components/notifications-menu'

type Notification = {
  id: number
  title: string
  body: string
  href: string | null
  read: boolean
}

const candidateLinks = [
  { href: '/candidate', label: 'Dashboard' },
  { href: '/candidate/directory', label: 'Directory' },
  { href: '/candidate/applications', label: 'Applications' },
  { href: '/candidate/certifications', label: 'Certifications' },
]

const employerLinks = [{ href: '/employer', label: 'Dashboard' }]

export async function AppShell({
  user,
  notifications,
  children,
}: {
  user: SessionUser
  notifications?: Notification[]
  children: React.ReactNode
}) {
  const links = user.role === 'employer' ? employerLinks : candidateLinks

  const notifs =
    notifications ??
    (await db
      .select({
        id: notification.id,
        title: notification.title,
        body: notification.body,
        href: notification.href,
        read: notification.read,
      })
      .from(notification)
      .where(eq(notification.userId, user.id))
      .orderBy(desc(notification.createdAt))
      .limit(20))

  return (
    <div className="min-h-svh bg-background flex flex-col">
      <header className="border-b border-border bg-sidebar sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-4 flex items-center justify-between h-14">
          <div className="flex items-center gap-6">
            <Link
              href={user.role === 'employer' ? '/employer' : '/candidate'}
              className="font-mono text-sm font-bold uppercase tracking-widest text-primary"
            >
              Apex<span className="text-foreground">Link</span>
            </Link>
            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-1"
            >
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="px-3 py-1.5 text-sm text-muted-foreground rounded-md hover:text-foreground hover:bg-accent transition-colors"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <NotificationsMenu notifications={notifs} />
            <span className="hidden sm:block text-xs text-muted-foreground font-mono">
              {user.name}
            </span>
            <SignOutButton />
          </div>
        </div>
        <nav
          aria-label="Primary mobile"
          className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-3 py-1 text-xs text-muted-foreground rounded-md hover:text-foreground hover:bg-accent whitespace-nowrap transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  )
}
