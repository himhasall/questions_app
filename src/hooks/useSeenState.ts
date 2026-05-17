import { useCallback } from 'react'
import type { AppLocalState, Level } from '../types'
import { STORAGE_KEY, CURRENT_SCHEMA_VERSION } from '../types'

function readState(): AppLocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshState()
    const state = JSON.parse(raw) as AppLocalState
    if (state.version > CURRENT_SCHEMA_VERSION) return freshState()
    if (state.version < CURRENT_SCHEMA_VERSION) return migrate(state)
    return state
  } catch {
    return freshState()
  }
}

function freshState(): AppLocalState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    seenQuestions: { casual: [], 'catching-feelings': [], exposed: [] },
  }
}

function migrate(state: AppLocalState): AppLocalState {
  // v1 is the baseline — no migration needed. Extend here for v2+.
  return { ...freshState(), ...state, version: CURRENT_SCHEMA_VERSION }
}

function writeState(state: AppLocalState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Quota exceeded or private browsing — silently ignore
  }
}

export default function useSeenState() {
  const getSeenIds = useCallback((level: Level): string[] => {
    try {
      return readState().seenQuestions[level]
    } catch {
      return []
    }
  }, [])

  const markSeen = useCallback((level: Level, id: string): void => {
    const state = readState()
    if (!state.seenQuestions[level].includes(id)) {
      state.seenQuestions[level].push(id)
      writeState(state)
    }
  }, [])

  const resetLevel = useCallback((level: Level): void => {
    const state = readState()
    state.seenQuestions[level] = []
    writeState(state)
  }, [])

  return { getSeenIds, markSeen, resetLevel }
}
