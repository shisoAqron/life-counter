import { useState } from 'react'
import { elapsedMs, type MatchState } from '../game/match'
import { formatElapsed } from '../game/time'
import { Dialog } from './Dialog'

interface Props {
  state: MatchState
  onConfirm: () => void
  onCancel: () => void
}

export function TimeResetDialog({ state, onConfirm, onCancel }: Props) {
  // 開いた時点の時間を示す。確認中も計測は続く
  const [elapsed] = useState(() => formatElapsed(elapsedMs(state, Date.now())))

  return (
    <Dialog title="時間リセット" onClose={onCancel}>
      <p>経過時間（{elapsed}）を消去し、00:00（停止中）にします。ライフは変わりません。</p>
      <div className="actions">
        <button type="button" className="button" autoFocus onClick={onCancel}>
          キャンセル
        </button>
        <button type="button" className="button button--primary" onClick={onConfirm}>
          リセットする
        </button>
      </div>
    </Dialog>
  )
}
