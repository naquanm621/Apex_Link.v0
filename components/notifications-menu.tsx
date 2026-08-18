'use client'

import Link from 'next/link'
import { Bell } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { markNotificationsRead } from '@/app/actions/candidate'

type Notification = {
  id: number
  title: string
  body: string
  href: string | null
  read: boolean
}

export function NotificationsMenu({
  notifications,
}: {
  notifications: Notification[]
}) {
  const unread = notifications.filter((n) => !n.read).length

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open && unread > 0) void markNotificationsRead()
      }}
    >
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" className="relative" />}
      >
        <Bell className="size-4" />
        <span className="sr-only">Notifications</span>
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 size-2 rounded-full bg-primary"
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="px-3 py-2 text-xs font-mono uppercase tracking-widest text-muted-foreground border-b border-border">
          Notifications
        </div>
        {notifications.length === 0 ? (
          <p className="px-3 py-6 text-sm text-muted-foreground text-center">
            Nothing yet.
          </p>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            {notifications.slice(0, 12).map((n) => {
              const inner = (
                <div className="px-3 py-2.5 hover:bg-accent transition-colors">
                  <p className="text-sm font-medium text-foreground flex items-center gap-2">
                    {!n.read && (
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full bg-primary shrink-0"
                      />
                    )}
                    {n.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {n.body}
                  </p>
                </div>
              )
              return n.href ? (
                <Link key={n.id} href={n.href} className="block">
                  {inner}
                </Link>
              ) : (
                <div key={n.id}>{inner}</div>
              )
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
