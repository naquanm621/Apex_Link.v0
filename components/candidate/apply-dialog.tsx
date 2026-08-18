'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { applyToCohort } from '@/app/actions/candidate'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function ApplyDialog({
  cohortId,
  cohortTitle,
  alreadyApplied,
  profileComplete,
}: {
  cohortId: number
  cohortTitle: string
  alreadyApplied: boolean
  profileComplete: boolean
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (alreadyApplied) {
    return (
      <Button disabled variant="secondary" size="sm">
        Applied
      </Button>
    )
  }

  const handleApply = async () => {
    setLoading(true)
    setError(null)
    const result = await applyToCohort(cohortId, note)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" disabled={!profileComplete} />}>
        {profileComplete ? 'Apply' : 'Complete profile to apply'}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Apply to {cohortTitle}</DialogTitle>
          <DialogDescription>
            One click starts your sponsored pathway. Add an optional note for
            the employer.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="cover-note">Note to employer (optional)</Label>
          <Textarea
            id="cover-note"
            rows={4}
            placeholder="Why this cohort is the right fit for you"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button onClick={handleApply} disabled={loading}>
          {loading ? 'Submitting...' : 'Submit application'}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
