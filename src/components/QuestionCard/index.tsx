import type { Level, Question } from '../../types'
import { LEVEL_CONFIG } from '../../lib/levelConfig'
import CardCounter from '../CardCounter'

interface QuestionCardProps {
  question: Question
  seen: number
  total: number
}

export default function QuestionCard({ question, seen, total }: QuestionCardProps) {
  const cfg = LEVEL_CONFIG[question.level as Level]

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Question card"
      className="relative rounded-2xl border-[3px] border-border-ink flex flex-col w-full min-h-[280px]"
      style={{
        backgroundColor: '#FFFDF7',
        boxShadow: '6px 6px 0 #0F172A',
        borderLeft: `6px solid ${cfg.primaryColor}`,
        padding: '32px 28px 20px 34px',
      }}
    >
      <p className="font-fredoka font-medium text-[22px] leading-[1.55] text-text-on-card flex-1">
        {question.text}
      </p>
      <CardCounter level={question.level as Level} seen={seen} total={total} />
    </div>
  )
}
