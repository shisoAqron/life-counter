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
      {/* 左半分が −1、右半分が +1。相手側は面ごと回転するので、本人から見た左右になる */}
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
