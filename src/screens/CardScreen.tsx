import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useTransform, useReducedMotion } from 'framer-motion'
import type { Level } from '../types'
import { LEVEL_CONFIG } from '../lib/levelConfig'
import EmojiBackground from '../components/EmojiBackground'
import QuestionCard from '../components/QuestionCard'
import ExhaustedCard from '../components/ExhaustedCard'
import ActionButtons from '../components/ActionButtons'
import useDeck from '../hooks/useDeck'

const VALID_LEVELS: Level[] = ['casual', 'catching-feelings', 'exposed']

type ExitDir = 'up' | 'right'

function makeCardVariants(reducedMotion: boolean) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.15 } },
      exit: () => ({ opacity: 0, transition: { duration: 0.15 } }),
    }
  }
  return {
    initial: { y: 40, scale: 0.96, opacity: 0 },
    animate: {
      y: 0,
      scale: 1,
      opacity: 1,
      transition: { type: 'spring', stiffness: 200, damping: 18 },
    },
    exit: (dir: ExitDir) =>
      dir === 'up'
        ? { y: -50, scale: 0.96, opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } }
        : { x: '120%', rotate: 12, opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } },
  }
}

const ghostSpring = { type: 'spring', stiffness: 170, damping: 26 }

export default function CardScreen() {
  const { level } = useParams<{ level: string }>()
  const navigate = useNavigate()

  const resolvedLevel: Level = VALID_LEVELS.includes(level as Level)
    ? (level as Level)
    : 'casual'

  const cfg = LEVEL_CONFIG[resolvedLevel]
  const { currentQuestion, seenCount, totalCount, isExhausted, drawNext, reset } =
    useDeck(resolvedLevel)

  const cardPhase: 'question' | 'exhausted' = isExhausted ? 'exhausted' : 'question'
  const prefersReducedMotion = useReducedMotion() ?? false
  const cardVariants = makeCardVariants(prefersReducedMotion)

  const [exitDirection, setExitDirection] = useState<ExitDir>('up')
  const [isAnimating, setIsAnimating] = useState(false)

  const dragY = useMotionValue(0)
  const rotateX = useTransform(dragY, [-200, 0, 200], [15, 0, -15])

  // Heavy haptic when exhausted card appears
  useEffect(() => {
    if (isExhausted) {
      navigator.vibrate?.([20, 50, 20])
    }
  }, [isExhausted])

  function handleBack() {
    navigate('/')
  }

  function advance(dir: ExitDir) {
    if (isAnimating) return
    setExitDirection(dir)
    setIsAnimating(true)
    setTimeout(() => {
      drawNext()
      setIsAnimating(false)
    }, 220)
  }

  function handleSkip() {
    navigator.vibrate?.([15, 0, 15])
    advance('right')
  }

  function handleNext() {
    navigator.vibrate?.(8)
    advance('up')
  }

  function handleKeepGoing() {
    if (isAnimating) return
    setExitDirection('up')
    setIsAnimating(true)
    navigator.vibrate?.(8)
    setTimeout(() => {
      reset()
      setIsAnimating(false)
    }, 220)
  }

  return (
    <div className="relative min-h-full bg-bg-app flex flex-col overflow-hidden">
      <EmojiBackground emojiSet={cfg.emojiSet} seed={resolvedLevel} />

      {/* Header */}
      <header
        className="relative z-20 flex items-center justify-between px-5 h-14 shrink-0"
        aria-label="Card screen header"
      >
        <button
          type="button"
          onClick={handleBack}
          aria-label="Back to level select"
          className="font-nunito font-medium text-[14px] text-text-on-dark min-w-[44px] min-h-[44px] flex items-center -ml-2 px-2"
        >
          ← Levels
        </button>

        <div
          className="font-nunito font-semibold text-[11px] tracking-widest uppercase px-3 py-1 rounded-full border-2"
          style={{
            backgroundColor: cfg.surfaceColor,
            borderColor: cfg.primaryColor,
            color: cfg.primaryColor,
          }}
          aria-label={`Current level: ${cfg.label}`}
        >
          {cfg.label}
        </div>
      </header>

      {/* Card area */}
      <main className="relative z-10 flex flex-col flex-1 px-5 pb-6 pt-4 max-w-md mx-auto w-full gap-6 justify-between">
        <div className="relative flex-1 flex items-center">
          <div className="relative w-full">
            {/* Ghost card 2 (furthest back) */}
            <motion.div
              aria-hidden="true"
              animate={{
                y: cardPhase === 'exhausted' ? 0 : -12,
                scale: cardPhase === 'exhausted' ? 1 : 0.88,
                filter: cardPhase === 'exhausted' ? 'brightness(1)' : 'brightness(0.70)',
              }}
              transition={ghostSpring}
              className="absolute inset-x-0 rounded-2xl border-[3px] border-border-ink"
              style={{
                height: '100%',
                backgroundColor: '#FFFDF7',
                boxShadow: '6px 6px 0 #0F172A',
                zIndex: 1,
              }}
            />
            {/* Ghost card 1 */}
            <motion.div
              aria-hidden="true"
              animate={{
                y: cardPhase === 'exhausted' ? 0 : -6,
                scale: cardPhase === 'exhausted' ? 1 : 0.94,
                filter: cardPhase === 'exhausted' ? 'brightness(1)' : 'brightness(0.85)',
              }}
              transition={ghostSpring}
              className="absolute inset-x-0 rounded-2xl border-[3px] border-border-ink"
              style={{
                height: '100%',
                backgroundColor: '#FFFDF7',
                boxShadow: '6px 6px 0 #0F172A',
                zIndex: 2,
              }}
            />

            {/* Animated front card */}
            <div className="relative" style={{ zIndex: 3 }}>
              <AnimatePresence mode="wait" custom={exitDirection}>
                {cardPhase === 'question' && currentQuestion ? (
                  <motion.div
                    key={currentQuestion.id}
                    custom={exitDirection}
                    variants={cardVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    style={prefersReducedMotion ? {} : { rotateX, transformPerspective: 1000 }}
                    drag={prefersReducedMotion ? false : 'y'}
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={0.7}
                    onDrag={(_, info) => dragY.set(info.offset.y)}
                    onDragEnd={(_, info) => {
                      dragY.set(0)
                      if (info.offset.y < -50 || info.velocity.y < -500) {
                        handleNext()
                      }
                    }}
                    whileDrag={prefersReducedMotion ? {} : { scale: 1.02, cursor: 'grabbing', zIndex: 99 }}
                  >
                    <QuestionCard
                      question={currentQuestion}
                      seen={seenCount}
                      total={totalCount}
                    />
                  </motion.div>
                ) : cardPhase === 'exhausted' ? (
                  <motion.div
                    key="exhausted"
                    custom={exitDirection}
                    variants={cardVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    <ExhaustedCard level={resolvedLevel} onKeepGoing={handleKeepGoing} />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
          {Array.from({ length: Math.min(totalCount, 5) }, (_, i) => (
            <motion.div
              key={i}
              animate={{
                width: i === (seenCount - 1) % 5 ? 32 : 6,
                backgroundColor:
                  i === (seenCount - 1) % 5 ? cfg.primaryColor : 'rgba(255,255,255,0.3)',
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="rounded-full"
              style={{ height: 6 }}
            />
          ))}
        </div>

        {/* Action buttons — hidden when exhausted (renders null) */}
        <ActionButtons
          level={resolvedLevel}
          hidden={cardPhase === 'exhausted'}
          onSkip={handleSkip}
          onNext={handleNext}
        />
      </main>
    </div>
  )
}
