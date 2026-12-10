import { Fragment, useEffect, useState, type CSSProperties } from 'react'
import {
  branchesOf,
  doneIn,
  findStop,
  lineVar,
  loadDone,
  nextStop,
  PATHWAYS,
  progressKey,
  routeLabel,
  saveDone,
  stopNumber,
  visibleStops,
} from './data'
import { PathwayMark } from './PathwayMark'
import { Roadmap, type RoadRole } from './Roadmap'
import type { RoadNode } from './roadmapData'
import { RouteMap } from './RouteMap'
import { SECTION_SETS } from './sectionSets'
import { Stepped } from './Stepped'
import type { Pathway, Stop } from './types'
import type { Route } from '../route'
import { drillLabel, type DrillId } from '../tabs'

interface LearnProps {
  active: boolean
  /** Stop to show, from a #learn/<id> link; a new object re-triggers the jump. */
  target: { stop: string | null; role?: string } | null
  onOpen: (id: DrillId) => void
  /** Go to another page (key terms or resources for this pathway). */
  onRoute: (r: Route) => void
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

const PATHWAY_KEY = 'qd-learn-pathway'
const initialPathway = () => {
  try {
    const id = localStorage.getItem(PATHWAY_KEY)
    if (id && PATHWAYS.some((x) => x.id === id)) return id
  } catch {
    // storage unavailable: start on the first pathway
  }
  return PATHWAYS[0].id
}

const pct = (n: number, of: number) => `${of ? Math.round((n / of) * 100) : 0}%`

/** Progress bar + "n / total" for a pathway. */
function Progress({ p, done }: { p: Pathway; done: Record<string, boolean> }) {
  const n = doneIn(p, done)
  return (
    <span className="pw-progress">
      <span className="pw-bar" aria-hidden>
        <i style={{ width: pct(n, p.stops.length) }} />
      </span>
      <span className="pw-count">
        {n}/{p.stops.length}
      </span>
    </span>
  )
}

export default function Learn({ active, target, onOpen, onRoute }: LearnProps) {
  const [pathwayId, setPathwayId] = useState(initialPathway)
  const p = PATHWAYS.find((x) => x.id === pathwayId) ?? PATHWAYS[0]
  const [filter, setFilter] = useState('all')
  const [done, setDone] = useState<Record<string, boolean>>(loadDone)
  const [pending, setPending] = useState<string | null>(null)
  const [current, setCurrent] = useState<string | null>(null)
  const [role, setRole] = useState<RoadRole>('all')
  const [toIntro, setToIntro] = useState(false)

  const shown = visibleStops(p, filter)
  const termCount = p.stops.reduce((n, s) => n + s.terms.length, 0)
  const next = nextStop(p, done)
  const momentCount = p.stops.reduce((n, s) => n + s.moments.length, 0)

  const choosePathway = (id: string) => {
    setPathwayId(id)
    setFilter('all')
    try {
      localStorage.setItem(PATHWAY_KEY, id)
    } catch {
      // best-effort
    }
  }

  /**
   * Show a stop from any pathway: switch pathway if needed, widen the track
   * filter if the stop is hidden, scroll to it, and make the URL shareable.
   */
  const goTo = (id: string) => {
    const found = findStop(id)
    if (!found) return
    const { pathway, stop } = found
    if (pathway.id !== p.id) {
      choosePathway(pathway.id)
    } else if (filter !== 'all' && stop.track !== p.trunk && stop.track !== filter) {
      setFilter(stop.track)
    }
    setPending(id)
    history.replaceState(null, '', `#learn/${id}`)
  }

  useEffect(() => {
    if (target?.stop) goTo(target.stop)
    if (target?.role === 'trader' || target?.role === 'researcher' || target?.role === 'developer')
      setRole(target.role)
    // goTo is recreated each render; react only to a new target
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  useEffect(() => {
    if (!pending || !active) return
    document.getElementById(`stop-${pending}`)?.scrollIntoView({ block: 'start' })
    setPending(null)
  }, [pending, active, filter, pathwayId])

  // a roadmap node opens its line: bring the pathway intro into view once it's rendered
  useEffect(() => {
    if (!toIntro || !active) return
    document.querySelector('.ln-intro')?.scrollIntoView({ block: 'start' })
    setToIntro(false)
  }, [toIntro, active, pathwayId, filter])

  const openNode = (n: RoadNode) => {
    if (n.pathway === 'careers') {
      onRoute({ view: 'roles', role: null })
      return
    }
    const pw = PATHWAYS.find((x) => x.id === n.pathway)
    if (!pw || !n.track) return
    choosePathway(pw.id)
    setFilter(n.track === pw.trunk ? 'all' : n.track)
    history.replaceState(null, '', '#learn')
    setToIntro(true)
  }

  // on narrow screens the pathway cards scroll sideways: keep the chosen one in view
  useEffect(() => {
    const row = document.querySelector<HTMLElement>('.pw-picker')
    const on = row?.querySelector<HTMLElement>('.pw-pick.on')
    if (row && on && row.scrollWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - 16
  }, [pathwayId, active])

  // highlight the stop being read in the side list
  useEffect(() => {
    if (!active) return
    const els = [...document.querySelectorAll<HTMLElement>('.ln .ln-stop')]
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)
        if (hit) setCurrent(hit.target.id.replace(/^stop-/, ''))
      },
      { rootMargin: '-15% 0px -75% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [active, pathwayId, filter])

  const toggleDone = (s: Stop) =>
    setDone((d) => {
      const k = progressKey(p.id, s.id)
      const nextDone = { ...d, [k]: !d[k] }
      saveDone(nextDone)
      return nextDone
    })

  return (
    <section className={'panel ln' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="page-head">
        <h1 className="page-title">Your roadmap</h1>
        <p className="page-sub">
          Learning is easy now; knowing what to learn isn't. Each pathway breaks a big subject into
          small stops: the idea in plain words, an everyday example, the key terms, and worked
          problems. Start at the top of the map and work down, or pick a role to see just its
          path.
        </p>
      </div>

      <Roadmap done={done} role={role} onRole={setRole} onOpen={openNode} />

      <h2 className="ln-browse">Browse by pathway</h2>
      <div className="pw-picker" role="group" aria-label="Choose a pathway">
        {PATHWAYS.map((x) => (
          <button
            key={x.id}
            type="button"
            className={'pw-pick' + (x.id === p.id ? ' on' : '')}
            aria-pressed={x.id === p.id}
            onClick={() => {
              choosePathway(x.id)
              history.replaceState(null, '', '#learn')
            }}
          >
            <span className="pw-pick-top">
              <PathwayMark pathway={x} size={40} />
              <span className={'pw-level ' + x.level.toLowerCase()}>{x.level}</span>
            </span>
            <span className="pw-step">{routeLabel(x.id)}</span>
            <b>{x.title}</b>
            <Progress p={x} done={done} />
          </button>
        ))}
      </div>

      <div className="ln-intro">
        <div className="ln-intro-text">
          <h2>{p.title}</h2>
          <p>{p.blurb}</p>
          <p className="ln-facts">
            {p.stops.length} stops · {termCount} key terms · {momentCount} worked examples
          </p>
        </div>
        <div className="ln-intro-cta">
          <Progress p={p} done={done} />
          {next ? (
            <button type="button" className="btn" onClick={() => goTo(next.id)}>
              {doneIn(p, done) ? 'Continue' : 'Start'}: {next.title} →
            </button>
          ) : (
            <span className="ln-complete">Pathway complete ✓</span>
          )}
        </div>
      </div>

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

      <div className="ln-layout">
        <nav className="ln-toc" aria-label={`Topics in ${p.title}`}>
          {shown.map((s, i) => {
            const newTrack = i === 0 || shown[i - 1].track !== s.track
            const isDone = !!done[progressKey(p.id, s.id)]
            return (
              <Fragment key={s.id}>
                {newTrack && (
                  <div className="ln-toc-h" style={{ color: lineVar(p, s.track) }}>
                    {p.tracks[s.track].name}
                  </div>
                )}
                <a
                  href={`#learn/${s.id}`}
                  className={(isDone ? 'done ' : '') + (current === s.id ? 'here' : '')}
                  aria-current={current === s.id ? 'location' : undefined}
                  style={{ '--c': lineVar(p, s.track) } as CSSProperties}
                  onClick={(e) => {
                    e.preventDefault()
                    goTo(s.id)
                  }}
                >
                  <i aria-hidden />
                  {s.title}
                </a>
              </Fragment>
            )
          })}
        </nav>

        <div className="ln-line">
          {shown.map((s, i) => {
            const isDone = !!done[progressKey(p.id, s.id)]
            const newTrack = i === 0 || shown[i - 1].track !== s.track
            const track = p.tracks[s.track]
            const drills = p.drillLinks[s.id] ?? []
            const lastOfTrack = i === shown.length - 1 || shown[i + 1].track !== s.track
            const set = lastOfTrack ? SECTION_SETS[`${p.id}/${s.track}`] : undefined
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
                    <p className="ln-example">
                      <b>Example</b>
                      {s.example}
                    </p>
                    <ul className="ln-terms">
                      {s.terms.map((t) => (
                        <li key={t.term}>
                          <b>{t.term}</b> · {t.def}
                        </li>
                      ))}
                    </ul>
                    {s.moments.map((m, k) => (
                      <Stepped
                        key={k}
                        question={m.question}
                        tags={[m.source]}
                        steps={[
                          { label: 'Hint', text: m.move },
                          { label: 'Working', text: m.walkthrough },
                        ]}
                        answer={m.answer}
                      />
                    ))}
                    <p className="ln-read">
                      Read more:{' '}
                      {s.links.map((l, k) => (
                        <Fragment key={l.url}>
                          {k > 0 && ' · '}
                          <a href={l.url} {...external}>
                            {l.name} ↗
                          </a>
                        </Fragment>
                      ))}
                    </p>
                    <p className="ln-practice">Practise: {s.practice}</p>
                    {drills.length > 0 && (
                      <div className="ln-drills">
                        {drills.map((d) => (
                          <button key={d} type="button" className="btn ghost" onClick={() => onOpen(d)}>
                            Drill this: {drillLabel(d)} →
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
                {set && (
                  <section className="ln-set" style={{ '--c': lineVar(p, s.track) } as CSSProperties}>
                    <h3>{track.name} · Interview set</h3>
                    <p className="ln-set-cap">
                      {set.length} questions in the style firms ask, with fresh numbers. Try each one before opening
                      a hint.
                    </p>
                    {set.map((q) => (
                      <Stepped
                        key={q.question}
                        question={q.question}
                        tags={[q.level, q.role]}
                        steps={[
                          { label: 'Hint 1', text: q.hints[0] },
                          { label: 'Hint 2', text: q.hints[1] },
                        ]}
                        answer={q.answer}
                        uses={q.uses.flatMap((id) => {
                          const f = findStop(id)
                          return f ? [{ id, title: f.stop.title }] : []
                        })}
                        onGo={goTo}
                      />
                    ))}
                  </section>
                )}
              </Fragment>
            )
          })}
        </div>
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

      <div className="ln-more">
        <button type="button" className="ln-more-card" onClick={() => onRoute({ view: 'terms', pathway: p.id })}>
          <b>Key terms A–Z</b>
          <span>All {termCount} terms from {p.title}, with where each is explained.</span>
        </button>
        <button
          type="button"
          className="ln-more-card"
          onClick={() => onRoute({ view: 'resources', pathway: p.id })}
        >
          <b>Free resources</b>
          <span>Courses, guides and tools to go deeper on {p.title}.</span>
        </button>
      </div>
    </section>
  )
}
