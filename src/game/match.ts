export const DEFAULT_START_LIFE = 20
export const START_LIFE_OPTIONS: readonly number[] = [0, DEFAULT_START_LIFE]
/** 保存値の検証と表示幅を成り立たせるための上下限 */
export const LIFE_LIMIT = 99999
export const STATE_VERSION = 1

export type Player = 0 | 1
export const OPPONENT: Player = 0
export const SELF: Player = 1

export interface MatchState {
  version: typeof STATE_VERSION
  lives: [number, number]
  startLife: number
  accumulatedMs: number
  /** 計測開始の Unix 時刻 (ms)。停止中は null */
  startedAt: number | null
}

export type MatchAction =
  | { type: 'adjust'; player: Player; delta: 1 | -1 }
  | { type: 'start'; now: number }
  | { type: 'pause'; now: number }
  | { type: 'resetLives'; startLife: number }
  | { type: 'resetTime' }

export function createMatch(startLife: number = DEFAULT_START_LIFE): MatchState {
  return {
    version: STATE_VERSION,
    lives: [startLife, startLife],
    startLife,
    accumulatedMs: 0,
    startedAt: null,
  }
}

export function isValidStartLife(value: unknown): value is number {
  return START_LIFE_OPTIONS.includes(value as number)
}

export function elapsedMs(
  { accumulatedMs, startedAt }: Pick<MatchState, 'accumulatedMs' | 'startedAt'>,
  now: number,
): number {
  return accumulatedMs + (startedAt === null ? 0 : Math.max(0, now - startedAt))
}

export function matchReducer(state: MatchState, action: MatchAction): MatchState {
  switch (action.type) {
    case 'adjust': {
      const lives: [number, number] = [...state.lives]
      const next = lives[action.player] + action.delta
      lives[action.player] = Math.min(LIFE_LIMIT, Math.max(-LIFE_LIMIT, next))
      return { ...state, lives }
    }
    case 'start':
      return state.startedAt === null ? { ...state, startedAt: action.now } : state
    case 'pause':
      return state.startedAt === null
        ? state
        : { ...state, accumulatedMs: elapsedMs(state, action.now), startedAt: null }
    case 'resetLives':
      return isValidStartLife(action.startLife)
        ? { ...state, lives: [action.startLife, action.startLife], startLife: action.startLife }
        : state
    case 'resetTime':
      return { ...state, accumulatedMs: 0, startedAt: null }
  }
}
