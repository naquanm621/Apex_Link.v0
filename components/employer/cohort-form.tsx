"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createCohort } from "@/app/actions/employer"
import { TRADE_TRACKS } from "@/lib/tracks"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus } from "lucide-react"

export function CohortForm() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: "",
    trackName: TRADE_TRACKS[0] as string,
    description: "",
    location: "",
    startingSalary: "65000",
    seats: "10",
    durationWeeks: "16",
    startDate: "",
    requirements: "",
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await createCohort({
      ...form,
      startingSalary: Number(form.startingSalary),
      seats: Number(form.seats),
      durationWeeks: Number(form.durationWeeks),
    })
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
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" aria-hidden="true" />
        New Cohort
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-sans">Create Sponsorship Cohort</DialogTitle>
          <DialogDescription>
            Define a fully sponsored certification pathway. It appears in the candidate directory immediately.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="cohort-title">Cohort title</Label>
            <Input
              id="cohort-title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="EV Infrastructure Technician Cohort"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cohort-track">Trade track</Label>
            <Select
              value={form.trackName}
              onValueChange={(v) => setForm((f) => ({ ...f, trackName: v ?? f.trackName }))}
            >
              <SelectTrigger id="cohort-track">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRADE_TRACKS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cohort-desc">Description</Label>
            <Textarea
              id="cohort-desc"
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="What does this pathway cover, and what happens at graduation?"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cohort-location">Location</Label>
              <Input
                id="cohort-location"
                required
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Phoenix, AZ"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cohort-salary">Starting salary (USD)</Label>
              <Input
                id="cohort-salary"
                type="number"
                min={1}
                required
                value={form.startingSalary}
                onChange={(e) => setForm((f) => ({ ...f, startingSalary: e.target.value }))}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cohort-seats">Seats</Label>
              <Input
                id="cohort-seats"
                type="number"
                min={1}
                max={500}
                required
                value={form.seats}
                onChange={(e) => setForm((f) => ({ ...f, seats: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cohort-duration">Weeks</Label>
              <Input
                id="cohort-duration"
                type="number"
                min={1}
                max={104}
                required
                value={form.durationWeeks}
                onChange={(e) => setForm((f) => ({ ...f, durationWeeks: e.target.value }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cohort-start">Start date</Label>
              <Input
                id="cohort-start"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cohort-reqs">Requirements</Label>
            <Textarea
              id="cohort-reqs"
              rows={2}
              value={form.requirements}
              onChange={(e) => setForm((f) => ({ ...f, requirements: e.target.value }))}
              placeholder="Valid driver license, basic electrical aptitude..."
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Cohort"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
