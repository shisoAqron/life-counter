import { describe, expect, it } from 'vitest'
import { createMatch } from './match'
import { loadMatch, parseMatch, saveMatch, storageKey, type StorageLike } from './storage'

function memoryStorage(): StorageLike {
  const data = new Map<string, string>()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  }
}

const denied = (): StorageLike => {
  throw new Error('denied')
}

describe('永続化', () => {
  it('保存した状態を復元する', () => {
    const storage = memoryStorage()
    const state = { ...createMatch(0), accumulatedMs: 1_500, startedAt: 2_000 }
    expect(saveMatch(() => storage, 'k', state)).toBe(true)
    expect(loadMatch(() => storage, 'k')).toEqual(state)
  })

  it.each([
    'こわれた値',
    'null',
    '[]',
    JSON.stringify({ ...createMatch(), version: 2 }),
    JSON.stringify({ ...createMatch(), lives: [20] }),
    JSON.stringify({ ...createMatch(), lives: [20, '20'] }),
    JSON.stringify({ ...createMatch(), startLife: 40 }),
    JSON.stringify({ ...createMatch(), accumulatedMs: null }),
    JSON.stringify({ ...createMatch(), startedAt: -1 }),
  ])('不正なデータを捨てる: %s', (raw) => {
    expect(parseMatch(raw)).toBeNull()
  })

  it('保存領域が使えなくても起動できる', () => {
    expect(loadMatch(denied, 'k')).toEqual(createMatch())
    expect(saveMatch(denied, 'k', createMatch())).toBe(false)
  })

  it('キーに公開パスを含める', () => {
    expect(storageKey('/life-counter/')).not.toBe(storageKey('/'))
  })
})
