import { STATUS_PIPELINE, STATUS_LABELS, type ApplicationStatus } from '@/lib/tracks'
import { Check, X } from 'lucide-react'

export function StatusTracker({ status }: { status: string }) {
  if (status === 'rejected') {
    return (
      <div className="flex items-center gap-2 text-sm text-destructive">
        <X className="size-4" aria-hidden />
        Not selected this cycle
      </div>
    )
  }

  const currentIndex = STATUS_PIPELINE.indexOf(status as ApplicationStatus)

  return (
    <ol className="flex items-center w-full" aria-label="Application progress">
      {STATUS_PIPELINE.map((step, i) => {
        const done = i < currentIndex
        const current = i === currentIndex
        return (
          <li
            key={step}
            className="flex items-center flex-1 last:flex-none"
            aria-current={current ? 'step' : undefined}
          >
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`flex size-6 items-center justify-center rounded-full border text-[10px] font-mono ${
                  done
                    ? 'bg-success border-success text-success-foreground'
                    : current
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'bg-muted border-border text-muted-foreground'
                }`}
              >
                {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span
                className={`text-[10px] font-mono uppercase tracking-wide whitespace-nowrap ${
                  current ? 'text-primary' : done ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {STATUS_LABELS[step].split(' — ')[0]}
              </span>
            </div>
            {i < STATUS_PIPELINE.length - 1 && (
              <div
                aria-hidden
                className={`h-px flex-1 mx-2 mb-5 ${done ? 'bg-success' : 'bg-border'}`}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
