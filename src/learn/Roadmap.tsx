import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { PATHWAYS, progressKey } from './data'
import { NODE_H, NODE_W, ROAD, ROAD_COLOR, ROAD_H, ROAD_ROLES, ROAD_W, rowY, type RoadNode } from './roadmapData'
import { ROLES, type Role } from '../careers/roleData'

export type RoadRole = Role['id'] | 'all'

interface RoadmapProps {
  done: Record<string, boolean>
  role: RoadRole
  onRole: (r: RoadRole) => void
  /** Open a node: its pathway line, or Careers for the last node. */
  onOpen: (n: RoadNode) => void
}

const byId = Object.fromEntries(ROAD.map((n) => [n.id, n]))
const pathwayTitle = (id: string) => PATHWAYS.find((p) => p.id === id)?.title ?? 'Careers'

/** Topics in a node's track, and how many are ticked done. */
function progress(n: RoadNode, done: Record<string, boolean>) {
  const p = PATHWAYS.find((x) => x.id === n.pathway)
  if (!p || !n.track) return null
  const stops = p.stops.filter((s) => s.track === n.track)
  return { total: stops.length, done: stops.filter((s) => done[progressKey(p.id, s.id)]).length }
}

/** Elbow connectors: down to a bus, across, down. The closing merge buses below its parents. */
const EDGES = ROAD.flatMap((n) =>
  n.parents.map((pid) => {
    const p = byId[pid]
    const top = rowY(n.row)
    const bottom = rowY(p.row) + NODE_H
    const bus = n.parents.length > 1 ? bottom + 20 : top - 20
    return { from: pid, to: n.id, d: `M${p.x} ${bottom}V${bus}H${n.x}V${top}` }
  }),
)

const ROLE_CHIPS: { id: RoadRole; label: string }[] = [
  { id: 'all', label: 'Everything' },
  ...ROLES.map((r) => ({ id: r.id, label: r.title })),
]

/** The whole Learn map as one top-down tree of tracks, with role highlighting. */
export function Roadmap({ done, role, onRole, onOpen }: RoadmapProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const lit = role === 'all' ? null : new Set(ROAD_ROLES[role])
  const isLit = (id: string) => !lit || lit.has(id)
  const sel = selected ? byId[selected] : null
  const selProgress = sel && progress(sel, done)

  const keyOpen = (e: KeyboardEvent, n: RoadNode) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setSelected(n.id)
    }
  }

  return (
    <section className="rm" aria-label="Roadmap">
      <div className="rm-chips" role="group" aria-label="Highlight a role's path">
        {ROLE_CHIPS.map((c) => (
          <button key={c.id} type="button" aria-pressed={role === c.id} onClick={() => onRole(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      {/* wide screens: the tree */}
      <svg className="rm-tree" viewBox={`0 0 ${ROAD_W} ${ROAD_H}`} role="group" aria-label="Roadmap tree">
        {EDGES.map((e) => {
          const on = isLit(e.from) && isLit(e.to)
          return (
            <path
              key={`${e.from}-${e.to}`}
              d={e.d}
              className={'rm-edge' + (lit && on ? ' lit' : '') + (on ? '' : ' dim')}
            />
          )
        })}
        {ROAD.map((n) => {
          const pr = progress(n, done)
          const size = n.label.length > 15 ? 12.5 : n.label.length > 12 ? 13.5 : 15
          return (
            <g
              key={n.id}
              className={
                'rm-node' +
                (isLit(n.id) ? '' : ' dim') +
                (selected === n.id ? ' sel' : '') +
                (n.id === 'careers' ? ' end' : '')
              }
              transform={`translate(${n.x - NODE_W / 2} ${rowY(n.row)})`}
              style={{ '--c': ROAD_COLOR[n.pathway] } as CSSProperties}
              role="button"
              tabIndex={0}
              aria-label={`${n.label}: ${n.goal}`}
              onClick={() => setSelected(n.id)}
              onKeyDown={(e) => keyOpen(e, n)}
            >
              <rect className="rm-box" width={NODE_W} height={NODE_H} rx={9} />
              <rect className="rm-bar" x={0} y={9} width={4} height={NODE_H - 18} rx={2} />
              <text className="rm-label" x={NODE_W / 2 + 2} y={22} fontSize={size}>
                {n.label}
              </text>
              <text className="rm-count" x={NODE_W / 2 + 2} y={38}>
                {pr ? `${pr.done}/${pr.total}` : '3 pages'}
              </text>
              <rect className="rm-track" x={13} y={NODE_H - 10} width={NODE_W - 22} height={4} rx={2} />
              {pr && pr.done > 0 && (
                <rect
                  className={'rm-fill' + (pr.done === pr.total ? ' full' : '')}
                  x={13}
                  y={NODE_H - 10}
                  width={((NODE_W - 22) * pr.done) / pr.total}
                  height={4}
                  rx={2}
                />
              )}
            </g>
          )
        })}
      </svg>

      <div className="rm-panel" aria-live="polite">
        {sel ? (
          <>
            <div className="rm-panel-text">
              <b>{sel.label}</b>{' '}
              <span className="rm-meta">
                · {pathwayTitle(sel.pathway)}
                {selProgress && ` · ${selProgress.done}/${selProgress.total} topics done`}
              </span>
              <p>You'll be able to: {sel.goal}</p>
              {sel.also && <span className="rm-meta">Also uses: {sel.also}</span>}
            </div>
            <button type="button" className="btn" onClick={() => onOpen(sel)}>
              {sel.pathway === 'careers' ? 'Open Careers →' : 'Open this line →'}
            </button>
          </>
        ) : (
          <span className="rm-meta">
            Tap a node to see what you'll be able to do after it. Lines mean "learn this first";
            nothing is locked.
          </span>
        )}
      </div>

      {/* phones: the same tree as stacked rows */}
      <ol className="rm-list">
        {ROAD.map((n) => {
          const pr = progress(n, done)
          return (
            <li key={n.id} className={isLit(n.id) ? '' : 'dim'} style={{ '--c': ROAD_COLOR[n.pathway] } as CSSProperties}>
              <button type="button" onClick={() => onOpen(n)}>
                <span className="rm-list-top">
                  <b>{n.label}</b>
                  <span className="rm-meta">{pr ? `${pr.done}/${pr.total}` : 'Careers'}</span>
                </span>
                <span className="rm-list-goal">{n.goal}</span>
                {n.parents.length > 0 && (
                  <span className="rm-meta">After: {n.parents.map((p) => byId[p].label).join(', ')}</span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
