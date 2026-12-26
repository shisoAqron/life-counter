import { useEffect, useState } from 'react'
import { elapsedMs, type MatchState } from '../game/match'
import { formatElapsed } from '../game/time'

type ClockState = Pick<MatchState, 'accumulatedMs' | 'startedAt'>

function useElapsedText({ accumulatedMs, startedAt }: ClockState): string {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (startedAt === null) return
    let timer: number | undefined
    const tick = () => {
      window.clearTimeout(timer)
      const current = Date.now()
      setNow(current)
      if (document.hidden) return
      // 次に表示が変わる秒の境界まで待つ
      const elapsed = elapsedMs({ accumulatedMs, startedAt }, current)
      timer = window.setTimeout(tick, 1000 - (elapsed % 1000))
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('pageshow', tick)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('pageshow', tick)
    }
  }, [accumulatedMs, startedAt])

  return formatElapsed(elapsedMs({ accumulatedMs, startedAt }, now))
}

/**
 * 同じ計時状態から 2 つの表示を出す。
 * mirror はヒンジ分割時に相手側の面へ置く表示で、読み上げから除外する。
 */
export function Clock(props: ClockState) {
  const text = useElapsedText(props)
  const long = text.length > 5 ? ' clock--long' : ''
  return (
    <>
      <div className={`clock clock--mirror${long}`} aria-hidden="true">
        {text}
      </div>
      <div className={`clock clock--main${long}`}>
        <span className="visually-hidden">経過時間 </span>
        {text}
      </div>
    </>
  )
}
