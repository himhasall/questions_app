import type { Level } from '../types'

interface LevelConfig {
  label: string
  emoji: string
  tagline: string
  sublabel: string
  primaryColor: string
  surfaceColor: string
  glowColor: string
  textOnPrimary: string
  emojiSet: string[]
  ariaLabel: string
}

export const LEVEL_CONFIG: Record<Level, LevelConfig> = {
  casual: {
    label: 'CASUAL',
    emoji: '🌻',
    tagline: 'Warm-up. No pressure.',
    sublabel: 'Preferences · Opinions · Fun',
    primaryColor: '#F59E0B',
    surfaceColor: '#FEF3C7',
    glowColor: 'rgba(245,158,11,0.15)',
    textOnPrimary: '#0F172A',
    emojiSet: ['🌻', '🎲', '🌈', '☕', '🎵', '🌙', '⭐', '🌿', '🎪', '🦋', '🍕', '🎈'],
    ariaLabel: 'Casual level — warm-up questions about preferences, opinions, and fun',
  },
  'catching-feelings': {
    label: 'CATCHING FEELINGS',
    emoji: '💌',
    tagline: 'Getting real.',
    sublabel: 'Feelings · Firsts · Unsaids',
    primaryColor: '#E11D48',
    surfaceColor: '#FFF1F2',
    glowColor: 'rgba(225,29,72,0.15)',
    textOnPrimary: '#FFFFFF',
    emojiSet: ['💌', '🥺', '✨', '🌸', '💭', '🌊', '🕊️', '💫', '🫶', '🌷', '🌙', '📝'],
    ariaLabel: 'Catching Feelings level — deeper questions about feelings, firsts, and things left unsaid',
  },
  exposed: {
    label: 'EXPOSED',
    emoji: '🔥',
    tagline: 'The brave tier.',
    sublabel: 'Deep stuff. A little flirty.',
    primaryColor: '#9333EA',
    surfaceColor: '#F3E8FF',
    glowColor: 'rgba(147,51,234,0.15)',
    textOnPrimary: '#FFFFFF',
    emojiSet: ['🔥', '💜', '🌙', '⚡', '🫦', '💋', '🌹', '🌑', '💎', '🥀', '✨', '🖤'],
    ariaLabel: 'Exposed level — brave questions about deep feelings and desires',
  },
}

export const LANDING_EMOJI_SET = [
  '🌻', '💌', '🔥', '🎲', '✨', '🌸', '🌙', '💜', '☕', '🥺', '⭐', '💎',
  '🦋', '💭', '⚡', '🎵', '🌷', '🖤', '🌿', '🫶', '🍕', '🌹', '🎈', '💫',
]
