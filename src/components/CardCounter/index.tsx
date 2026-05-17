import type { Level } from '../../types'
import { LEVEL_CONFIG } from '../../lib/levelConfig'

interface CardCounterProps {
  level: Level
  seen: number
  total: number
}

export default function CardCounter({ level, seen, total }: CardCounterProps) {
  const cfg = LEVEL_CONFIG[level]
  return (
    <div
      className="flex items-center justify-between pt-3 border-t border-border-ink/10 mt-auto"
      aria-label={`Question ${seen} of ${total}. ${cfg.label} level.`}
    >
      <span
        className="font-nunito font-semibold text-[11px] tracking-widest uppercase"
        style={{ color: cfg.primaryColor }}
      >
        {cfg.label}
      </span>
      <span className="font-nunito font-semibold text-[11px] text-text-on-card/60">
        {seen} / {total}
      </span>
    </div>
  )
}
