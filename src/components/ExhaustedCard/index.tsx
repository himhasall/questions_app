import { motion } from 'framer-motion'
import type { Level } from '../../types'
import { LEVEL_CONFIG } from '../../lib/levelConfig'

interface ExhaustedCardProps {
  level: Level
  onKeepGoing: () => void
}

export default function ExhaustedCard({ level, onKeepGoing }: ExhaustedCardProps) {
  const cfg = LEVEL_CONFIG[level]

  function handleKeepGoing() {
    navigator.vibrate?.(8)
    onKeepGoing()
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <div
        role="region"
        aria-label="All questions seen — reshuffling deck"
        className="relative rounded-2xl border-[3px] border-border-ink flex flex-col w-full min-h-[280px]"
        style={{
          backgroundColor: '#FFFDF7',
          boxShadow: '6px 6px 0 #0F172A',
          borderLeft: `6px solid ${cfg.primaryColor}`,
          padding: '32px 28px 20px 34px',
        }}
      >
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="font-fredoka font-semibold text-[24px] text-text-on-card leading-tight mb-3">
            you've seen<br />them all.
          </p>
          <p className="font-nunito text-[15px] text-text-muted leading-relaxed">
            Reshuffling the deck —<br />everything's fair game again.
          </p>
        </div>
        <div className="pt-3 border-t border-border-ink/10 mt-auto flex justify-end">
          <span className="font-nunito font-semibold text-[11px] tracking-widest uppercase text-text-on-card/60">
            all seen
          </span>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={handleKeepGoing}
        aria-label="Keep going — reshuffle and continue"
        whileTap={{ scale: 0.97 }}
        className="w-full h-[52px] rounded-[10px] border-2 border-border-ink font-fredoka font-semibold text-[16px]"
        style={{
          backgroundColor: cfg.primaryColor,
          color: cfg.textOnPrimary,
          boxShadow: 'inset 0 0 15px rgba(255,255,255,0.12)',
        }}
      >
        keep going →
      </motion.button>
    </div>
  )
}
