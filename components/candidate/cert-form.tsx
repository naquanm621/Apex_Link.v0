"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { addCertification } from "@/app/actions/candidate"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus } from "lucide-react"

export function CertForm() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: "", issuer: "", credentialId: "", issueDate: "" })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await addCertification(form)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setForm({ name: "", issuer: "", credentialId: "", issueDate: "" })
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" aria-hidden="true" />
        Add Certification
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-sans">Add Certification</DialogTitle>
          <DialogDescription>
            Record an existing credential. It will be marked pending until reviewed.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="cert-name">Certification name</Label>
            <Input
              id="cert-name"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="OSHA 30-Hour General Industry"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="cert-issuer">Issuing organization</Label>
            <Input
              id="cert-issuer"
              required
              value={form.issuer}
              onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))}
              placeholder="OSHA Training Institute"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cert-id">Credential ID</Label>
              <Input
                id="cert-id"
                value={form.credentialId}
                onChange={(e) => setForm((f) => ({ ...f, credentialId: e.target.value }))}
                placeholder="Optional"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cert-date">Issue date</Label>
              <Input
                id="cert-date"
                type="date"
                value={form.issueDate}
                onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))}
              />
            </div>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Certification"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
