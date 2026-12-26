import { useState } from 'react'
import { OPPONENT, SELF, START_LIFE_OPTIONS, type MatchState } from '../game/match'
import { Dialog } from './Dialog'

interface Props {
  state: MatchState
  onConfirm: (startLife: number) => void
  onCancel: () => void
}

export function NewMatchDialog({ state, onConfirm, onCancel }: Props) {
  const [startLife, setStartLife] = useState(state.startLife)

  return (
    <Dialog title="新しい対戦" onClose={onCancel}>
      <p>
        現在のライフ（相手 {state.lives[OPPONENT]}／自分 {state.lives[SELF]}）と経過時間を消去します。
      </p>
      <fieldset className="choices">
        <legend>両者の開始ライフ</legend>
        {START_LIFE_OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            className="button choice"
            aria-pressed={option === startLife}
            onClick={() => setStartLife(option)}
          >
            {option}
          </button>
        ))}
      </fieldset>
      <p className="hint">両者 {startLife}、00:00（停止中）で始めます。</p>
      <div className="actions">
        <button type="button" className="button" autoFocus onClick={onCancel}>
          キャンセル
        </button>
        <button type="button" className="button button--primary" onClick={() => onConfirm(startLife)}>
          開始する
        </button>
      </div>
    </Dialog>
  )
}
