import { describe, expect, it } from 'vitest'
import {
  createMatch,
  elapsedMs,
  matchReducer,
  OPPONENT,
  SELF,
  type MatchAction,
  type MatchState,
} from './match'
import { formatElapsed } from './time'

const run = (state: MatchState, actions: MatchAction[]) => actions.reduce(matchReducer, state)
const repeat = (times: number, action: MatchAction): MatchAction[] => Array(times).fill(action)

describe('ライフ', () => {
  it('対象の値だけを変える', () => {
    const state = run(createMatch(), [
      ...repeat(10, { type: 'adjust', player: SELF, delta: 1 }),
      ...repeat(12, { type: 'adjust', player: SELF, delta: -1 }),
    ])
    expect(state.lives).toEqual([20, 18])
  })

  it('0 開始、負数、3 桁以上を扱う', () => {
    expect(
      run(createMatch(0), [{ type: 'adjust', player: OPPONENT, delta: -1 }]).lives,
    ).toEqual([-1, 0])
    const many = run(createMatch(), repeat(980, { type: 'adjust', player: SELF, delta: 1 }))
    expect(many.lives).toEqual([20, 1000])
  })

  it('0 になっても計時を止めない', () => {
    const state = run(createMatch(1), [
      { type: 'start', now: 0 },
      { type: 'adjust', player: SELF, delta: -1 },
    ])
    expect(state.startedAt).toBe(0)
  })

  it('ライフリセットは両者のライフだけを初期化し、計時を続ける', () => {
    const state = run(createMatch(), [
      { type: 'start', now: 0 },
      { type: 'adjust', player: SELF, delta: -1 },
      { type: 'resetLives', startLife: 0 },
    ])
    expect(state).toEqual({ ...createMatch(0), startedAt: 0 })
  })

  it('時間リセットは時間だけを初期化して停止する', () => {
    const state = run(createMatch(), [
      { type: 'adjust', player: SELF, delta: -1 },
      { type: 'start', now: 0 },
      { type: 'pause', now: 5_000 },
      { type: 'start', now: 6_000 },
      { type: 'resetTime' },
    ])
    expect(state).toEqual({ ...createMatch(), lives: [20, 19] })
  })

  it('0 と 20 以外の開始値ではリセットしない', () => {
    const state = createMatch()
    for (const startLife of [-1, 1.5, 40, Number.NaN]) {
      expect(matchReducer(state, { type: 'resetLives', startLife })).toBe(state)
    }
  })
})

describe('計時', () => {
  it('30 秒計測、10 秒停止、15 秒再計測で 00:45', () => {
    const state = run(createMatch(), [
      { type: 'start', now: 1_000 },
      { type: 'pause', now: 31_000 },
      { type: 'start', now: 41_000 },
    ])
    expect(formatElapsed(elapsedMs(state, 56_000))).toBe('00:45')
  })

  it('二重の開始と停止を無視する', () => {
    const state = run(createMatch(), [
      { type: 'start', now: 0 },
      { type: 'start', now: 5_000 },
      { type: 'pause', now: 10_000 },
      { type: 'pause', now: 20_000 },
    ])
    expect(state.accumulatedMs).toBe(10_000)
  })

  it('端末時計が戻っても減らない', () => {
    expect(elapsedMs({ accumulatedMs: 5_000, startedAt: 10_000 }, 0)).toBe(5_000)
  })

  it('秒未満は表示時だけ切り捨て、60 分以降は時を表示する', () => {
    expect(formatElapsed(999)).toBe('00:00')
    expect(formatElapsed(3_599_999)).toBe('59:59')
    expect(formatElapsed(3_600_000)).toBe('1:00:00')
  })
})
