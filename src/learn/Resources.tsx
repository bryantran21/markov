import { useEffect, useState } from 'react'
import { PATHWAYS } from './data'
import { PathwayMark } from './PathwayMark'
import { DATA_SOURCES } from './dataSources'

interface ResourcesProps {
  active: boolean
  /** Pathway to show first, from a #resources/<pathway> link; a new object re-applies it. */
  target: { pathway: string | null } | null
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const
const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')

/** Filter value for the market-data group (not a pathway id). */
const DATA = 'data'
const isFilter = (id: string | null) => id === DATA || PATHWAYS.some((p) => p.id === id)

/** Free market data to practise on, then every pathway's free resources. */
export default function Resources({ active, target }: ResourcesProps) {
  const [pathway, setPathway] = useState<string | null>(null)

  useEffect(() => {
    if (target) setPathway(target.pathway && isFilter(target.pathway) ? target.pathway : null)
  }, [target])

  const choose = (id: string | null) => {
    setPathway(id)
    history.replaceState(null, '', id ? `#resources/${id}` : '#resources')
  }

  const shown = pathway ? PATHWAYS.filter((p) => p.id === pathway) : PATHWAYS
  const showData = pathway === null || pathway === DATA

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
        {[null, DATA, ...PATHWAYS.map((p) => p.id)].map((id) => (
          <button key={id ?? 'all'} type="button" aria-pressed={pathway === id} onClick={() => choose(id)}>
            {id === null ? 'Everything' : id === DATA ? 'Market data' : PATHWAYS.find((p) => p.id === id)!.title}
          </button>
        ))}
      </div>

      {showData && (
        <section className="res-group">
          <h2>Market data to practise on</h2>
          <p className="res-group-sub">
            Free or free-to-start data for your own projects: pull prices, compute returns, rebuild an
            order book. Each is for personal use under its own licence, so sign up with your own
            account.
          </p>
          <ul className="res-grid">
            {DATA_SOURCES.map((d) => (
              <li key={d.url}>
                <a href={d.url} {...external} className="res-card">
                  <b>{d.name}</b>
                  <span className="res-for">{d.for}</span>
                  <span className="res-free">{d.free}</span>
                  {d.note && <span className="res-note">{d.note}</span>}
                  <span className="res-host">{host(d.url)} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pathway !== DATA && shown.map((p) => (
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
