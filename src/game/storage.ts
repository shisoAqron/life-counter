import { createMatch, isValidStartLife, LIFE_LIMIT, STATE_VERSION, type MatchState } from './match'

export function storageKey(basePath: string): string {
  return `life-counter:${basePath}:match`
}

function isLife(value: unknown): value is number {
  return Number.isInteger(value) && Math.abs(value as number) <= LIFE_LIMIT
}

function isTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

export function parseMatch(raw: string | null): MatchState | null {
  if (raw === null) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const { version, lives, startLife, accumulatedMs, startedAt } = data as Record<string, unknown>
  if (
    version !== STATE_VERSION ||
    !Array.isArray(lives) ||
    lives.length !== 2 ||
    !isLife(lives[0]) ||
    !isLife(lives[1]) ||
    !isValidStartLife(startLife) ||
    !isTime(accumulatedMs) ||
    !(startedAt === null || isTime(startedAt))
  ) {
    return null
  }
  return { version, lives: [lives[0], lives[1]], startLife, accumulatedMs, startedAt }
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

/** getStorage は、localStorage の参照自体が例外になる環境を扱うための関数 */
export function loadMatch(getStorage: () => StorageLike, key: string): MatchState {
  try {
    return parseMatch(getStorage().getItem(key)) ?? createMatch()
  } catch {
    return createMatch()
  }
}

/** 保存できたら true */
export function saveMatch(
  getStorage: () => StorageLike,
  key: string,
  state: MatchState,
): boolean {
  try {
    getStorage().setItem(key, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
