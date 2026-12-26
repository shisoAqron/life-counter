import { useCallback, useState } from 'react'
import { Clock } from './components/Clock'
import { HelpDialog } from './components/HelpDialog'
import { NewMatchDialog } from './components/NewMatchDialog'
import { PlayerPanel } from './components/PlayerPanel'
import { OPPONENT, SELF, type Player } from './game/match'
import { useMatch } from './useMatch'

export function App() {
  const { state, dispatch, saveFailed } = useMatch()
  const [dialog, setDialog] = useState<'new' | 'help' | null>(null)
  const close = () => setDialog(null)

  const adjust = useCallback(
    (player: Player, delta: 1 | -1) => dispatch({ type: 'adjust', player, delta }),
    [dispatch],
  )

  const running = state.startedAt !== null
  // 幅の狭い画面では「一時停止」を 2 行に折り返す
  const pauseLabel = (
    <>
      一時
      <wbr />
      停止
    </>
  )
  const toggleLabel = running ? pauseLabel : state.accumulatedMs > 0 ? '再開' : '開始'

  return (
    <main className="board">
      <PlayerPanel
        player={OPPONENT}
        name="相手"
        side="opponent"
        life={state.lives[OPPONENT]}
        onAdjust={adjust}
      />
      <button
        type="button"
        className="button toggle"
        onClick={() => dispatch({ type: running ? 'pause' : 'start', now: Date.now() })}
      >
        {toggleLabel}
      </button>
      <Clock accumulatedMs={state.accumulatedMs} startedAt={state.startedAt} />
      <button type="button" className="button reset" onClick={() => setDialog('new')}>
        新しい
        <wbr />
        対戦
      </button>
      <PlayerPanel
        player={SELF}
        name="自分"
        side="self"
        life={state.lives[SELF]}
        onAdjust={adjust}
      />
      <button type="button" className="help" aria-label="ヘルプ" onClick={() => setDialog('help')}>
        ？
      </button>
      {saveFailed && (
        <p className="notice" role="status">
          保存できないため、再読み込みすると復元できません
        </p>
      )}

      {dialog === 'new' && (
        <NewMatchDialog
          state={state}
          onCancel={close}
          onConfirm={(startLife) => {
            dispatch({ type: 'reset', startLife })
            close()
          }}
        />
      )}
      {dialog === 'help' && <HelpDialog onClose={close} />}
    </main>
  )
}
