import { useState } from 'react'
import { OPPONENT, SELF, START_LIFE_OPTIONS, type MatchState } from '../game/match'
import { Dialog } from './Dialog'

interface Props {
  state: MatchState
  onConfirm: (startLife: number) => void
  onCancel: () => void
}

export function LifeResetDialog({ state, onConfirm, onCancel }: Props) {
  const [startLife, setStartLife] = useState(state.startLife)

  return (
    <Dialog title="ライフリセット" onClose={onCancel}>
      <p>
        現在のライフ（相手 {state.lives[OPPONENT]}／自分 {state.lives[SELF]}）を消去します。経過時間は変わりません。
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
      <div className="actions">
        <button type="button" className="button" autoFocus onClick={onCancel}>
          キャンセル
        </button>
        <button type="button" className="button button--primary" onClick={() => onConfirm(startLife)}>
          リセットする
        </button>
      </div>
    </Dialog>
  )
}
