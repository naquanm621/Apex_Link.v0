'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveProfile, runQualificationEngine } from '@/app/actions/candidate'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Sparkles } from 'lucide-react'

type Profile = {
  headline: string | null
  location: string | null
  workHistory: string | null
  education: string | null
  skills: string | null
  phone: string | null
} | null

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [form, setForm] = useState({
    headline: profile?.headline ?? '',
    location: profile?.location ?? '',
    workHistory: profile?.workHistory ?? '',
    education: profile?.education ?? '',
    skills: profile?.skills ?? '',
    phone: profile?.phone ?? '',
  })
  const [status, setStatus] = useState<
    'idle' | 'saving' | 'analyzing' | 'error'
  >('idle')
  const [error, setError] = useState<string | null>(null)

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setStatus('saving')

    const saveResult = await saveProfile(form)
    if (saveResult.error) {
      setError(saveResult.error)
      setStatus('error')
      return
    }

    setStatus('analyzing')
    const aiResult = await runQualificationEngine()
    if (aiResult.error) {
      setError(aiResult.error)
      setStatus('error')
      return
    }

    router.push('/candidate')
    router.refresh()
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="headline">Headline</Label>
            <Input
              id="headline"
              placeholder="e.g. Warehouse lead exploring smart trades"
              value={form.headline}
              onChange={set('headline')}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="City, State"
              value={form.location}
              onChange={set('location')}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="workHistory">
            Work history <span className="text-primary">*</span>
          </Label>
          <Textarea
            id="workHistory"
            required
            rows={6}
            placeholder="Describe your roles, responsibilities, and anything hands-on: equipment operated, systems maintained, teams led..."
            value={form.workHistory}
            onChange={set('workHistory')}
          />
          <p className="text-xs text-muted-foreground">
            The AI Qualification Engine reads this to map you to smart-trade
            tracks. Detail pays off.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="education">Education</Label>
            <Textarea
              id="education"
              rows={3}
              placeholder="Schooling, certificates, training programs"
              value={form.education}
              onChange={set('education')}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="skills">Skills</Label>
            <Textarea
              id="skills"
              rows={3}
              placeholder="e.g. electrical wiring, forklift operation, Excel, customer service"
              value={form.skills}
              onChange={set('skills')}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:max-w-xs">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="(555) 555-5555"
            value={form.phone}
            onChange={set('phone')}
          />
        </div>

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={status === 'saving' || status === 'analyzing'}
          className="sm:self-start"
        >
          <Sparkles className="size-4" aria-hidden />
          {status === 'saving'
            ? 'Saving profile...'
            : status === 'analyzing'
              ? 'AI is mapping your tracks...'
              : 'Save & run AI qualification'}
        </Button>
      </form>
    </Card>
  )
}
