import { useState, useEffect, useCallback, useRef } from 'react'
import type { Level, Question } from '../types'
import { getQuestionsByLevel } from '../data/questions'
import useSeenState from './useSeenState'

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

interface DeckState {
  // Full shuffled draw order for this session (includes already-shown card at index 0)
  queue: Question[]
  // Index of the card currently shown (0-based into queue)
  index: number
  isExhausted: boolean
}

export default function useDeck(level: Level) {
  const { getSeenIds, markSeen, resetLevel } = useSeenState()
  const allQuestions = getQuestionsByLevel(level)
  const totalCount = allQuestions.length

  // Build the initial deck (pure computation, no side effects)
  const [deck, setDeck] = useState<DeckState>(() => {
    const seenIds = getSeenIds(level)
    const unseen = allQuestions.filter((q) => !seenIds.includes(q.id))
    const source = unseen.length > 0 ? unseen : allQuestions
    const shuffled = fisherYatesShuffle(source)
    return { queue: shuffled, index: 0, isExhausted: shuffled.length === 0 }
  })

  const currentQuestion: Question | null =
    deck.isExhausted ? null : (deck.queue[deck.index] ?? null)

  // Mark the initial question as seen once after mount (avoids side effects in render)
  const initialMarkRef = useRef(false)
  useEffect(() => {
    if (!initialMarkRef.current && currentQuestion) {
      initialMarkRef.current = true
      markSeen(level, currentQuestion.id)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const drawNext = useCallback((): void => {
    setDeck((prev) => {
      if (prev.isExhausted) return prev
      const nextIndex = prev.index + 1
      if (nextIndex >= prev.queue.length) {
        return { ...prev, isExhausted: true }
      }
      const next = prev.queue[nextIndex]
      markSeen(level, next.id)
      return { ...prev, index: nextIndex }
    })
  }, [level, markSeen])

  const reset = useCallback((): void => {
    resetLevel(level)
    const freshQueue = fisherYatesShuffle(allQuestions)
    const first = freshQueue[0]
    markSeen(level, first.id)
    setDeck({ queue: freshQueue, index: 0, isExhausted: false })
  }, [level, allQuestions, resetLevel, markSeen])

  const seenCount = deck.isExhausted ? totalCount : deck.index + 1

  return {
    currentQuestion,
    seenCount,
    totalCount,
    isExhausted: deck.isExhausted,
    drawNext,
    reset,
  }
}
