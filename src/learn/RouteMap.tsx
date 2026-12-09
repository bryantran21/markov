import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { branchesOf, lineVar, progressKey } from './data'
import type { Pathway, Stop } from './types'

interface RouteMapProps {
  pathway: Pathway
  done: Record<string, boolean>
  /** 'all' or a branch track id; other branches are dimmed. */
  filter: string
  onSelect: (stopId: string) => void
}

/**
 * Transit-line map: the trunk runs left to right, then splits into one coloured
 * line per branch. Filled stops are done. Every stop is a keyboard-focusable
 * button with a large invisible hit area for touch.
 */
export function RouteMap({ pathway: p, done, filter, onSelect }: RouteMapProps) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const narrow = width < 620
  const H = narrow ? 230 : 250
  const trunk = p.stops.filter((s) => s.track === p.trunk)
  const branches = branchesOf(p)

  const pad = narrow ? 8 : 24
  const splitX = width * (narrow ? 0.45 : 0.5)
  const midY = H / 2
  const rowY = (i: number) =>
    branches.length > 1 ? H * (0.18 + (0.64 * i) / (branches.length - 1)) : midY
  const endX = width - pad - (narrow ? 10 : 110)
  const r = narrow ? 5 : 9
  const sw = narrow ? 3 : 4
  const dimmed = (track: string) => filter !== 'all' && track !== p.trunk && track !== filter

  const stopEl = (s: Stop, x: number, y: number) => {
    const color = lineVar(p, s.track)
    const isDone = done[progressKey(p.id, s.id)]
    const activate = () => onSelect(s.id)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        activate()
      }
    }
    return (
      <g
        key={s.id}
        className="ln-map-stop"
        role="button"
        tabIndex={0}
        aria-label={`${s.title}${isDone ? ' (done)' : ''}`}
        onClick={activate}
        onKeyDown={onKey}
      >
        <title>{s.title}</title>
        <circle cx={x} cy={y} r={16} fill="transparent" />
        <circle
          cx={x}
          cy={y}
          r={r}
          strokeWidth={sw}
          style={{ stroke: color, fill: isDone ? color : 'var(--bg)' }}
        />
      </g>
    )
  }

  const label = (text: string, x: number, y: number, props: Record<string, unknown> = {}) => (
    <text x={x} y={y} className="ln-map-label" {...props}>
      {text}
    </text>
  )

  return (
    <div className="ln-map" ref={box} style={{ height: H }}>
      {width > 0 && (
        <svg width={width} height={H} role="group" aria-label={`${p.title} route map`}>
          <line
            x1={pad}
            y1={midY}
            x2={splitX}
            y2={midY}
            strokeWidth={8}
            strokeLinecap="round"
            style={{ stroke: lineVar(p, p.trunk) }}
          />
          {branches.map((t, i) => {
            const y = rowY(i)
            return (
              <path
                key={t}
                d={`M${splitX} ${midY} C${splitX + 50} ${midY},${splitX + 30} ${y},${splitX + 90} ${y} L${endX} ${y}`}
                fill="none"
                strokeWidth={8}
                strokeLinecap="round"
                opacity={dimmed(t) ? 0.25 : 1}
                style={{ stroke: lineVar(p, t) }}
              />
            )
          })}

          {label(p.tracks[p.trunk].name, pad, midY - (narrow ? 18 : 46), { fontWeight: 700 })}
          {trunk.map((s, i) => {
            const x = pad + 12 + ((splitX - pad - 40) * i) / Math.max(1, trunk.length - 1)
            return (
              <g key={s.id}>
                {stopEl(s, x, midY)}
                {!narrow && width > 820 && s.short &&
                  label(s.short, x, midY + (i % 2 ? -22 : 32), { textAnchor: 'middle', className: 'ln-map-label soft' })}
              </g>
            )
          })}

          {branches.map((t, i) => {
            const y = rowY(i)
            const stops = p.stops.filter((s) => s.track === t)
            const x0 = splitX + (narrow ? 80 : 110)
            const name = p.tracks[t].name
            return (
              <g key={t} opacity={dimmed(t) ? 0.25 : 1}>
                {stops.map((s, j) =>
                  stopEl(s, x0 + ((endX - x0) * (stops.length > 1 ? j / (stops.length - 1) : 0)), y),
                )}
                {narrow
                  ? label(name, splitX + 96, y - 16, { fontWeight: 700, style: { fill: lineVar(p, t) } })
                  : label(name, endX + 18, y + 5, { fontWeight: 700, style: { fill: lineVar(p, t) } })}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
