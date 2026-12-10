import { useEffect, useState } from 'react'
import { PATHWAYS } from './data'
import { PathwayMark } from './PathwayMark'

interface ResourcesProps {
  active: boolean
  /** Pathway to show first, from a #resources/<pathway> link; a new object re-applies it. */
  target: { pathway: string | null } | null
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

/** Every pathway's free resources, grouped by pathway. */
export default function Resources({ active, target }: ResourcesProps) {
  const [pathway, setPathway] = useState<string | null>(null)

  useEffect(() => {
    if (target) setPathway(target.pathway && PATHWAYS.some((p) => p.id === target.pathway) ? target.pathway : null)
  }, [target])

  const choose = (id: string | null) => {
    setPathway(id)
    history.replaceState(null, '', id ? `#resources/${id}` : '#resources')
  }

  const shown = pathway ? PATHWAYS.filter((p) => p.id === pathway) : PATHWAYS

  return (
    <section className={'panel res' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="page-head">
        <h1 className="page-title">Free resources</h1>
        <p className="page-sub">
          Courses, guides, data and tools worth your time, all free to use. Picked per pathway, so
          you know what each one is for.
        </p>
      </div>

      <div className="ln-filters" role="group" aria-label="Pathway">
        {[null, ...PATHWAYS.map((p) => p.id)].map((id) => (
          <button key={id ?? 'all'} type="button" aria-pressed={pathway === id} onClick={() => choose(id)}>
            {id ? PATHWAYS.find((p) => p.id === id)!.title : 'All pathways'}
          </button>
        ))}
      </div>

      {shown.map((p) => (
        <section key={p.id} className="res-group">
          <h2>
            <PathwayMark pathway={p} size={36} />
            {p.title}
          </h2>
          <ul className="res-grid">
            {p.resources.map((r) => (
              <li key={r.url}>
                <a href={r.url} {...external} className="res-card">
                  <b>{r.name}</b>
                  <span className="res-for">{r.for}</span>
                  <span className="res-host">{host(r.url)} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  )
}
