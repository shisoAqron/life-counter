import type { Player } from '../game/match'

interface Props {
  player: Player
  name: '相手' | '自分'
  side: 'opponent' | 'self'
  life: number
  onAdjust: (player: Player, delta: 1 | -1) => void
}

export function PlayerPanel({ player, name, side, life, onAdjust }: Props) {
  return (
    <section className={`player player--${side}`} aria-label={name}>
      {/*
       * 上下に並ぶ配置は本人から見て左が −1、右が +1。
       * 左右に並ぶ配置は上が +1、下が −1（styles.css で切り替える）
       */}
      <button
        type="button"
        className="zone zone--minus"
        aria-label={`${name}のライフを1減らす`}
        onClick={() => onAdjust(player, -1)}
      />
      <button
        type="button"
        className="zone zone--plus"
        aria-label={`${name}のライフを1増やす`}
        onClick={() => onAdjust(player, 1)}
      />
      <output className="life" data-digits={String(life).length}>
        <span className="visually-hidden">{name}のライフ </span>
        {life}
      </output>
    </section>
  )
}
