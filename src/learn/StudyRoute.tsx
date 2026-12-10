import { doneIn, PATHWAYS, SIDE_LINES, STUDY_ROUTE } from './data'
import type { View } from '../tabs'

interface StudyRouteProps {
  done: Record<string, boolean>
  /** Open a pathway (at its next stop). */
  onPathway: (id: string) => void
  onGo: (v: View) => void
}

const byId = (id: string) => PATHWAYS.find((p) => p.id === id)!

/** The suggested order through the site, drawn as one transit line. */
export function StudyRoute({ done, onPathway, onGo }: StudyRouteProps) {
  const steps = [
    ...STUDY_ROUTE.map((id) => {
      const p = byId(id)
      const n = doneIn(p, done)
      return {
        key: id,
        title: p.title,
        sub: n ? `${n}/${p.stops.length} done` : `${p.stops.length} stops`,
        full: n === p.stops.length,
        go: () => onPathway(id),
      }
    }),
    { key: 'roles', title: 'Pick a role', sub: 'Trader, researcher or dev', full: false, go: () => onGo('roles') },
    { key: 'firms', title: 'Prep by firm', sub: 'Drill what they test', full: false, go: () => onGo('firms') },
  ]
  return (
    <div className="sr">
      <ol className="sr-line">
        {steps.map((s, i) => (
          <li key={s.key}>
            <button type="button" className={s.full ? 'full' : ''} onClick={s.go}>
              <i aria-hidden>{i + 1}</i>
              <b>{s.title}</b>
              <span>{s.sub}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="sr-side">
        Side lines, any time:{' '}
        {SIDE_LINES.map((id, i) => (
          <span key={id}>
            {i > 0 && ' · '}
            <button type="button" className="link-btn" onClick={() => onPathway(id)}>
              {byId(id).title}
            </button>
          </span>
        ))}
        . Core for finance and investing roles, optional for quant ones.
      </p>
    </div>
  )
}
