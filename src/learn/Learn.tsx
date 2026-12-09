import { Fragment, useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  branchesOf,
  findStop,
  glossary,
  glossaryLetter,
  lineVar,
  loadDone,
  PATHWAYS,
  progressKey,
  saveDone,
  search,
  stopNumber,
  visibleStops,
} from './data'
import { RouteMap } from './RouteMap'
import type { Stop } from './types'
import { Stat } from '../components/Stat'
import { tabLabel, type TabId } from '../tabs'

interface LearnProps {
  active: boolean
  /** Stop to show, from a #learn/<id> link; a new object re-triggers the jump. */
  target: { id: string | null } | null
  onOpen: (id: TabId) => void
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

export default function Learn({ active, target, onOpen }: LearnProps) {
  const [pathwayId, setPathwayId] = useState(PATHWAYS[0].id)
  const p = PATHWAYS.find((x) => x.id === pathwayId) ?? PATHWAYS[0]
  const [filter, setFilter] = useState('all')
  const [done, setDone] = useState<Record<string, boolean>>(loadDone)
  const [query, setQuery] = useState('')
  const [pending, setPending] = useState<string | null>(null)

  const shown = visibleStops(p, filter)
  const doneCount = shown.filter((s) => done[progressKey(p.id, s.id)]).length
  const results = useMemo(() => search(query), [query])
  const titleOf = (id: string) => PATHWAYS.find((x) => x.id === id)?.title ?? id
  const doneIn = (x: (typeof PATHWAYS)[number]) => x.stops.filter((s) => done[progressKey(x.id, s.id)]).length
  const terms = useMemo(() => glossary(p), [p])

  /**
   * Show a stop from any pathway: switch pathway if needed, widen the track
   * filter if the stop is hidden, scroll to it, and make the URL shareable.
   */
  const goTo = (id: string) => {
    const found = findStop(id)
    if (!found) return
    const { pathway, stop } = found
    if (pathway.id !== p.id) {
      setPathwayId(pathway.id)
      setFilter('all')
    } else if (filter !== 'all' && stop.track !== p.trunk && stop.track !== filter) {
      setFilter(stop.track)
    }
    setPending(id)
    history.replaceState(null, '', `#learn/${id}`)
  }

  useEffect(() => {
    if (target?.id) goTo(target.id)
    // goTo is recreated each render; react only to a new target
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  useEffect(() => {
    if (!pending || !active) return
    document.getElementById(`stop-${pending}`)?.scrollIntoView({ block: 'start' })
    setPending(null)
  }, [pending, active, filter, pathwayId])

  const toggleDone = (s: Stop) =>
    setDone((d) => {
      const next = { ...d, [progressKey(p.id, s.id)]: !d[progressKey(p.id, s.id)] }
      saveDone(next)
      return next
    })

  return (
    <section className={'panel ln' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="panel-head">
        <div className="panel-title">Learn</div>
        <div className="stats">
          <Stat value={`${doneCount} / ${shown.length}`} label="stops done" />
        </div>
      </div>
      <div className="panel-sub ln-lede">
        Learning is easy now; knowing what to learn isn't. Each pathway breaks a big subject into
        small stops, with the key terms worth looking up. Search across all of them, or pick one.
        Free resources only.
      </div>

      {PATHWAYS.length > 1 && (
        <div className="ln-pathways" role="group" aria-label="Choose a pathway">
          {PATHWAYS.map((x) => (
            <button
              key={x.id}
              type="button"
              className={'chip' + (x.id === p.id ? ' on' : '')}
              aria-pressed={x.id === p.id}
              onClick={() => {
                setPathwayId(x.id)
                setFilter('all')
                history.replaceState(null, '', '#learn')
              }}
            >
              {x.title}
              <span className="ln-pw-count">
                {doneIn(x)}/{x.stops.length}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="ln-search">
        <input
          type="search"
          placeholder="Search topics & key terms, e.g. kelly"
          aria-label="Search topics and key terms"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query.trim() && (
          <div className="ln-results" role="region" aria-label="Search results">
            {!results.stops.length && !results.terms.length && (
              <p className="ln-none">No matches. Try a shorter or different word.</p>
            )}
            {results.stops.length > 0 && (
              <div>
                <div className="ln-results-h">Topics</div>
                {results.stops.map(({ pathway, stop: s }) => (
                  <button
                    key={s.id}
                    type="button"
                    className="ln-hit"
                    style={{ '--c': lineVar(pathway, s.track) } as CSSProperties}
                    onClick={() => {
                      setQuery('')
                      goTo(s.id)
                    }}
                  >
                    <b>{s.title}</b>
                    <span>
                      {pathway.title} · {pathway.tracks[s.track].name} · {s.tagline}
                    </span>
                  </button>
                ))}
              </div>
            )}
            {results.terms.length > 0 && (
              <div>
                <div className="ln-results-h">Key terms</div>
                {results.terms.map((t) => (
                  <button
                    key={`${t.stopId}:${t.term}`}
                    type="button"
                    className="ln-hit"
                    style={
                      { '--c': lineVar(findStop(t.stopId)!.pathway, t.track) } as CSSProperties
                    }
                    onClick={() => {
                      setQuery('')
                      goTo(t.stopId)
                    }}
                  >
                    <b>{t.term}</b>
                    <span>
                      {t.def} · in {t.stopTitle} ({titleOf(t.pathwayId)})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <h2 className="ln-pw-title">{p.title}</h2>
      <p className="ln-pw-blurb">{p.blurb}</p>

      <RouteMap pathway={p} done={done} filter={filter} onSelect={goTo} />

      <div className="ln-filters" role="group" aria-label="Choose a track">
        {['all', ...branchesOf(p)].map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={filter === t}
            style={{ '--c': t === 'all' ? 'var(--text)' : lineVar(p, t) } as CSSProperties}
            onClick={() => setFilter(t)}
          >
            <i />
            {t === 'all' ? 'Whole map' : p.tracks[t].name}
          </button>
        ))}
      </div>

      <div className="ln-line">
        {shown.map((s, i) => {
          const isDone = !!done[progressKey(p.id, s.id)]
          const newTrack = i === 0 || shown[i - 1].track !== s.track
          const track = p.tracks[s.track]
          const drills = p.drillLinks[s.id] ?? []
          return (
            <Fragment key={s.id}>
              {newTrack && (
                <h2 className="ln-part" style={{ color: lineVar(p, s.track) }}>
                  {track.name}
                  <small>
                    {track.blurb}
                    {s.track !== p.trunk && ` Branches off after ${p.tracks[p.trunk].name}.`}
                  </small>
                </h2>
              )}
              <article
                id={`stop-${s.id}`}
                className={'ln-stop' + (isDone ? ' done' : '')}
                style={{ '--c': lineVar(p, s.track) } as CSSProperties}
              >
                <div className="ln-dot" aria-hidden>
                  {stopNumber(p, s)}
                </div>
                <div className="ln-card">
                  <div className="ln-head">
                    <div>
                      <h3>
                        <a
                          href={`#learn/${s.id}`}
                          onClick={(e) => {
                            e.preventDefault()
                            goTo(s.id)
                          }}
                        >
                          {s.title}
                        </a>
                      </h3>
                      <span className="ln-tag">{s.tagline}</span>
                    </div>
                    <label className="ln-done">
                      <input type="checkbox" checked={isDone} onChange={() => toggleDone(s)} />
                      Done
                    </label>
                  </div>
                  <p className="ln-plain">{s.plain}</p>
                  <ul className="ln-terms">
                    {s.terms.map((t) => (
                      <li key={t.term}>
                        <b>{t.term}</b> · {t.def}
                      </li>
                    ))}
                  </ul>
                  {s.moments.map((m, k) => (
                    <details key={k} className="ln-moment" open={i === 0 && k === 0}>
                      <summary>
                        <span>
                          {m.question}
                          <span className="ln-src">{m.source}</span>
                        </span>
                      </summary>
                      <div className="ln-body">
                        <p className="ln-move">The move: {m.move}</p>
                        <p>{m.walkthrough}</p>
                        <p>
                          Answer: <span className="ln-ans">{m.answer}</span>
                        </p>
                      </div>
                    </details>
                  ))}
                  <p className="ln-practice">Practise: {s.practice}</p>
                  {drills.length > 0 && (
                    <div className="ln-drills">
                      {drills.map((d) => (
                        <button key={d} type="button" className="btn ghost" onClick={() => onOpen(d)}>
                          Drill this: {tabLabel(d)} →
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            </Fragment>
          )
        })}
      </div>

      <section className="ln-section">
        <h2>End of the line: build one thing</h2>
        <div className="ln-projects">
          {p.projects.map((pr) => (
            <div key={pr.title} className="ln-project" style={{ '--c': lineVar(p, pr.track) } as CSSProperties}>
              <h4>{pr.title}</h4>
              <span className="ln-tag">{p.tracks[pr.track].name}</span>
              <p>{pr.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="ln-section">
        <h2>Free resources</h2>
        <ul className="ln-resources">
          {p.resources.map((r) => (
            <li key={r.url}>
              <a href={r.url} {...external}>
                {r.name} ↗
              </a>
              <span>{r.for}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="ln-section">
        <h2>Key terms A–Z</h2>
        <p className="ln-sub">
          Every term on this pathway in one place. Tap a topic to jump to where it's explained.
        </p>
        <ul className="ln-glossary">
          {terms.map((t, i) => {
            const letter = glossaryLetter(t.term)
            const first = i === 0 || glossaryLetter(terms[i - 1].term) !== letter
            return (
              <li key={`${t.stopId}:${t.term}`} className="ln-gl-item">
                {first && (
                  <span className="ln-gl-letter" aria-hidden>
                    {letter}
                  </span>
                )}
                <b>{t.term}</b>
                <span>
                  {t.def} ·{' '}
                  <a
                    href={`#learn/${t.stopId}`}
                    onClick={(e) => {
                      e.preventDefault()
                      goTo(t.stopId)
                    }}
                  >
                    {t.stopTitle}
                  </a>
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </section>
  )
}
