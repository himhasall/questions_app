export type Level = 'casual' | 'catching-feelings' | 'exposed'

export interface Question {
  id: string
  level: Level
  text: string
}

export interface SeenQuestionsState {
  casual: string[]
  'catching-feelings': string[]
  exposed: string[]
}

export interface AppLocalState {
  version: number
  seenQuestions: SeenQuestionsState
}

export const STORAGE_KEY = 'datingApp_v1'
export const CURRENT_SCHEMA_VERSION = 1
export const QUESTIONS_PER_LEVEL = 50
export const LEVELS: Level[] = ['casual', 'catching-feelings', 'exposed']
