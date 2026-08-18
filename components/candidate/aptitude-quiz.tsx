'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveAptitudeScore } from '@/app/actions/candidate'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

const QUESTIONS: {
  q: string
  options: string[]
  answer: number
}[] = [
  {
    q: 'A circuit breaker keeps tripping when a machine starts. The most likely cause is:',
    options: [
      'The breaker is too large',
      'Inrush current exceeds the breaker rating',
      'The machine is unplugged',
      'The wire is too thick',
    ],
    answer: 1,
  },
  {
    q: 'If a pump moves 40 gallons in 5 minutes, how many gallons does it move per hour?',
    options: ['200', '320', '480', '640'],
    answer: 2,
  },
  {
    q: 'A ladder must be placed 1 foot from a wall for every 4 feet of height. For a 16-foot ladder, the base should be:',
    options: ['2 feet out', '3 feet out', '4 feet out', '8 feet out'],
    answer: 2,
  },
  {
    q: 'Which reading indicates a fully charged 12V battery?',
    options: ['10.5V', '11.2V', '12.6V', '14.8V'],
    answer: 2,
  },
  {
    q: 'A sensor reports temperature every 30 seconds. How many readings in 24 hours?',
    options: ['1,440', '2,880', '4,320', '5,760'],
    answer: 1,
  },
  {
    q: 'Torque is best described as:',
    options: [
      'The speed of rotation',
      'A rotational force',
      'Electrical resistance',
      'Fluid pressure',
    ],
    answer: 1,
  },
  {
    q: 'In a network diagram, data flows A to B to C. If B fails and there is no other path, then:',
    options: [
      'C still receives data',
      'A stops sending automatically',
      'C is unreachable from A',
      'The data reroutes itself',
    ],
    answer: 2,
  },
  {
    q: 'The FIRST step before servicing any powered equipment is:',
    options: [
      'Put on gloves',
      'Lockout/tagout the energy source',
      'Notify the customer',
      'Take photos',
    ],
    answer: 1,
  },
]

export function AptitudeQuiz({ existingScore }: { existingScore: number | null }) {
  const router = useRouter()
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [done, setDone] = useState(false)
  const [finalScore, setFinalScore] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  const handleNext = async () => {
    const isCorrect = Number(selected) === QUESTIONS[index].answer
    const nextCorrect = correct + (isCorrect ? 1 : 0)

    if (index + 1 < QUESTIONS.length) {
      setCorrect(nextCorrect)
      setIndex(index + 1)
      setSelected(null)
      return
    }

    const score = Math.round((nextCorrect / QUESTIONS.length) * 100)
    setFinalScore(score)
    setDone(true)
    setSaving(true)
    await saveAptitudeScore(score)
    setSaving(false)
    router.refresh()
  }

  if (!started && existingScore === null) {
    return (
      <Card className="p-6 flex flex-col gap-3">
        <h3 className="font-semibold text-foreground">Aptitude assessment</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          An 8-question mechanical and logical reasoning check. Employers see
          your score alongside your profile — a strong result moves you up the
          ranks.
        </p>
        <Button onClick={() => setStarted(true)} className="self-start">
          Start assessment
        </Button>
      </Card>
    )
  }

  if (existingScore !== null && !started) {
    return (
      <Card className="p-6 flex flex-col gap-3">
        <h3 className="font-semibold text-foreground">Aptitude assessment</h3>
        <div className="flex items-center gap-3">
          <span className="font-mono text-3xl text-primary">{existingScore}</span>
          <span className="text-sm text-muted-foreground">/ 100 on record</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="self-start bg-transparent"
          onClick={() => {
            setStarted(true)
            setIndex(0)
            setCorrect(0)
            setSelected(null)
            setDone(false)
            setFinalScore(null)
          }}
        >
          Retake
        </Button>
      </Card>
    )
  }

  if (done) {
    return (
      <Card className="p-6 flex flex-col gap-3">
        <h3 className="font-semibold text-foreground">Assessment complete</h3>
        <div className="flex items-center gap-3">
          <span className="font-mono text-4xl text-primary">{finalScore}</span>
          <span className="text-sm text-muted-foreground">/ 100</span>
        </div>
        <p className="text-sm text-muted-foreground">
          {saving ? 'Saving your score...' : 'Score saved to your profile.'}
        </p>
      </Card>
    )
  }

  const question = QUESTIONS[index]

  return (
    <Card className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Aptitude assessment</h3>
        <span className="font-mono text-xs text-muted-foreground">
          {index + 1} / {QUESTIONS.length}
        </span>
      </div>
      <Progress value={(index / QUESTIONS.length) * 100} />
      <p className="text-sm text-foreground leading-relaxed">{question.q}</p>
      <RadioGroup
        value={selected ?? ''}
        onValueChange={setSelected}
        className="flex flex-col gap-2"
      >
        {question.options.map((opt, i) => (
          <Label
            key={i}
            htmlFor={`opt-${index}-${i}`}
            className={`flex items-center gap-3 rounded-md border p-3 text-sm cursor-pointer ${
              selected === String(i)
                ? 'border-primary bg-primary/10'
                : 'border-border'
            }`}
          >
            <RadioGroupItem value={String(i)} id={`opt-${index}-${i}`} />
            {opt}
          </Label>
        ))}
      </RadioGroup>
      <Button
        onClick={handleNext}
        disabled={selected === null}
        className="self-start"
      >
        {index + 1 === QUESTIONS.length ? 'Finish' : 'Next'}
      </Button>
    </Card>
  )
}
