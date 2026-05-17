import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import type { Level } from '../../types'
import { LEVEL_CONFIG } from '../../lib/levelConfig'

interface LevelCardProps {
  level: Level
}

export default function LevelCard({ level }: LevelCardProps) {
  const navigate = useNavigate()
  const cfg = LEVEL_CONFIG[level]

  function handleTap() {
    navigator.vibrate?.(8)
    navigate(`/play/${level}`)
  }

  return (
    <div className="relative">
      {/* Glow aura */}
      <div
        className="absolute -inset-3 rounded-2xl blur-xl opacity-60 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 80% 60% at 50% 50%, ${cfg.glowColor}, transparent)`,
        }}
      />

      {/* Card */}
      <motion.button
        type="button"
        onClick={handleTap}
        aria-label={cfg.ariaLabel}
        whileTap={{ scale: 0.97 }}
        className="relative w-full text-left rounded-xl border-2 border-border-ink px-6 py-5 min-h-[96px] flex flex-col justify-between"
        style={{
          backgroundColor: cfg.surfaceColor,
          boxShadow: '4px 4px 0 #0F172A',
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p
              className="font-nunito font-semibold text-xs tracking-widest mb-1"
              style={{ color: cfg.primaryColor }}
            >
              {cfg.label}
            </p>
            <p className="font-nunito font-normal text-[15px] text-text-on-card">
              {cfg.tagline}
            </p>
          </div>
          <span className="text-2xl ml-3 mt-0.5" aria-hidden="true">
            {cfg.emoji}
          </span>
        </div>
        <p className="font-nunito text-[13px] text-text-muted mt-2">
          {cfg.sublabel}
        </p>
      </motion.button>
    </div>
  )
}
