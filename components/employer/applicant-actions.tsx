"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  updateApplicationStatus,
  scheduleInterview,
  runApplicantRanking,
  completeMilestone,
} from "@/app/actions/employer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Sparkles, CalendarPlus, Check, X, CheckCircle2 } from "lucide-react"

export function RankButton({ cohortId }: { cohortId: number }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="flex items-center gap-3">
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <Button
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null)
            const res = await runApplicantRanking(cohortId)
            if (res.error) setError(res.error)
            else router.refresh()
          })
        }
      >
        <Sparkles className="size-4" aria-hidden="true" />
        {pending ? "Ranking..." : "Run AI Ranking"}
      </Button>
    </div>
  )
}

export function StatusActions({
  applicationId,
  status,
}: {
  applicationId: number
  status: string
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [interviewOpen, setInterviewOpen] = useState(false)
  const [interviewForm, setInterviewForm] = useState({
    scheduledAt: "",
    format: "video",
    notes: "",
  })
  const [error, setError] = useState<string | null>(null)

  function setStatus(next: "under_review" | "interview" | "accepted" | "placed" | "rejected") {
    startTransition(async () => {
      setError(null)
      const res = await updateApplicationStatus(applicationId, next)
      if (res.error) setError(res.error)
      else router.refresh()
    })
  }

  async function handleInterview(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const res = await scheduleInterview({ applicationId, ...interviewForm })
    if (res.error) {
      setError(res.error)
      return
    }
    setInterviewOpen(false)
    router.refresh()
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "applied" ? (
        <Button size="sm" variant="secondary" disabled={pending} onClick={() => setStatus("under_review")}>
          Start Review
        </Button>
      ) : null}
      {(status === "applied" || status === "under_review") ? (
        <Button size="sm" variant="secondary" disabled={pending} onClick={() => setInterviewOpen(true)}>
          <CalendarPlus className="size-4" aria-hidden="true" />
          Schedule Interview
        </Button>
      ) : null}
      {(status === "under_review" || status === "interview") ? (
        <Button size="sm" disabled={pending} onClick={() => setStatus("accepted")}>
          <Check className="size-4" aria-hidden="true" />
          Approve
        </Button>
      ) : null}
      {status === "accepted" ? (
        <Button size="sm" disabled={pending} onClick={() => setStatus("placed")}>
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Mark Placed
        </Button>
      ) : null}
      {status !== "rejected" && status !== "placed" ? (
        <Button size="sm" variant="ghost" disabled={pending} onClick={() => setStatus("rejected")}>
          <X className="size-4" aria-hidden="true" />
          Deny
        </Button>
      ) : null}
      {error ? <p className="w-full text-xs text-destructive">{error}</p> : null}

      <Dialog open={interviewOpen} onOpenChange={setInterviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-sans">Schedule Interview</DialogTitle>
            <DialogDescription>The candidate is notified immediately.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInterview} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="iv-when">Date &amp; time</Label>
                <Input
                  id="iv-when"
                  type="datetime-local"
                  required
                  value={interviewForm.scheduledAt}
                  onChange={(e) =>
                    setInterviewForm((f) => ({ ...f, scheduledAt: e.target.value }))
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="iv-format">Format</Label>
                <Select
                  value={interviewForm.format}
                  onValueChange={(v) => setInterviewForm((f) => ({ ...f, format: v ?? "video" }))}
                >
                  <SelectTrigger id="iv-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                    <SelectItem value="onsite">On-site</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="iv-notes">Notes</Label>
              <Textarea
                id="iv-notes"
                rows={2}
                value={interviewForm.notes}
                onChange={(e) => setInterviewForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Optional context for the candidate"
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit">Schedule &amp; Notify</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function MilestoneCheckButton({ milestoneId }: { milestoneId: number }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={pending}
      aria-label="Mark milestone complete"
      onClick={() =>
        startTransition(async () => {
          await completeMilestone(milestoneId)
          router.refresh()
        })
      }
    >
      <Check className="size-4" aria-hidden="true" />
      {pending ? "Saving..." : "Complete"}
    </Button>
  )
}
