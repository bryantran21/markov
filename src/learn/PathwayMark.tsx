import { branchesOf, lineVar } from './data'
import type { Pathway } from './types'

/** Tiny transit-map glyph of a pathway: its trunk splitting into each branch, in line colours. */
export function PathwayMark({ pathway: p, size = 56 }: { pathway: Pathway; size?: number }) {
  const branches = branchesOf(p)
  const W = 56
  const H = 28
  const mid = H / 2
  const ys = branches.map((_, i) => (branches.length === 1 ? mid : 4 + ((H - 8) * i) / (branches.length - 1)))
  return (
    <svg
      className="pw-mark"
      width={size}
      height={(size * H) / W}
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden
    >
      {branches.map((t, i) => (
        <path
          key={t}
          d={`M22 ${mid} C30 ${mid} 30 ${ys[i]} 38 ${ys[i]} L52 ${ys[i]}`}
          stroke={lineVar(p, t)}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      <path d={`M4 ${mid} L24 ${mid}`} stroke={lineVar(p, p.trunk)} strokeWidth="3" strokeLinecap="round" />
      <circle cx="4" cy={mid} r="2.6" fill="var(--bg)" stroke={lineVar(p, p.trunk)} strokeWidth="1.8" />
      {branches.map((t, i) => (
        <circle key={t} cx="52" cy={ys[i]} r="2.6" fill="var(--bg)" stroke={lineVar(p, t)} strokeWidth="1.8" />
      ))}
    </svg>
  )
}
