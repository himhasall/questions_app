import { useReducedMotion } from 'framer-motion'

interface EmojiItem {
  emoji: string
  x: number
  y: number
  size: number
  opacity: number
  duration: number
  delay: number
}

interface EmojiBackgroundProps {
  emojiSet: string[]
  seed?: string
}

function seededRandom(seed: string, index: number): number {
  let hash = 0
  const str = seed + index
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash % 10000) / 10000
}

function buildEmojiItems(emojiSet: string[], seed: string, count: number): EmojiItem[] {
  return Array.from({ length: count }, (_, i) => {
    const r = (offset: number) => seededRandom(seed, i * 10 + offset)
    return {
      emoji: emojiSet[i % emojiSet.length],
      x: r(0) * 100,
      y: r(1) * 100,
      size: 28 + r(2) * 24,
      opacity: 0.08 + r(3) * 0.05,
      duration: 6 + r(4) * 5,
      delay: r(5) * -6,
    }
  })
}

export default function EmojiBackground({ emojiSet, seed = 'default' }: EmojiBackgroundProps) {
  const items = buildEmojiItems(emojiSet, seed, 24)
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
    >
      {/* SVG grid layer */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.08]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${seed}`} x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${seed})`} />
      </svg>

      {/* Emoji layer */}
      {items.map((item, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            fontSize: `${item.size}px`,
            opacity: item.opacity,
            animation: prefersReducedMotion
              ? 'none'
              : `emojiFloat ${item.duration}s ease-in-out ${item.delay}s infinite`,
            lineHeight: 1,
          }}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  )
}
