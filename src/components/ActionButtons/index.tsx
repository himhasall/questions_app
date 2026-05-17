import { motion } from 'framer-motion'
import type { Level } from '../../types'
import { LEVEL_CONFIG } from '../../lib/levelConfig'

interface ActionButtonsProps {
  level: Level
  hidden: boolean
  onSkip: () => void
  onNext: () => void
}

export default function ActionButtons({ level, hidden, onSkip, onNext }: ActionButtonsProps) {
  if (hidden) return null

  const cfg = LEVEL_CONFIG[level]

  return (
    <div className="flex gap-3 w-full" role="group" aria-label="Card actions">
      <motion.button
        type="button"
        onClick={onSkip}
        aria-label="Skip this question"
        whileTap={{ scale: 0.97, opacity: 0.6 }}
        className="h-[52px] flex-1 font-nunito text-[14px] text-text-muted"
      >
        skip
      </motion.button>
      <motion.button
        type="button"
        onClick={onNext}
        aria-label="Next card"
        whileTap={{ scale: 0.97 }}
        className="h-[52px] flex-[2] rounded-[10px] border-2 border-border-ink font-fredoka font-semibold text-[16px]"
        style={{
          backgroundColor: cfg.primaryColor,
          color: cfg.textOnPrimary,
          boxShadow: 'inset 0 0 15px rgba(255,255,255,0.12)',
        }}
      >
        next card →
      </motion.button>
    </div>
  )
}
