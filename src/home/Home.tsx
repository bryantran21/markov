import { useEffect, useState } from 'react'
import { doneIn, loadDone, nextStop, PATHWAYS, routeLabel } from '../learn/data'
import { PathwayMark } from '../learn/PathwayMark'
import { StudyRoute } from '../learn/StudyRoute'
import { ROLES } from '../careers/roleData'
import type { Route } from '../route'
import { DRILLS, type View } from '../tabs'
import type { CSSProperties } from 'react'

interface HomeProps {
  active: boolean
  /** Go to a view. */
  onGo: (v: View) => void
  /** Open a Learn topic by stop id. */
  onTopic: (stopId: string) => void
  onRoute: (r: Route) => void
}

const STOP_COUNT = PATHWAYS.reduce((n, p) => n + p.stops.length, 0)
const TERM_COUNT = PATHWAYS.reduce((n, p) => n + p.stops.reduce((m, s) => m + s.terms.length, 0), 0)

/** Decorative transit map for the hero: lines leaving one station in every direction. */
function HeroArt() {
  const lines = [
    { c: 'var(--line-green)', d: 'M20 150 H120 C160 150 170 60 210 60 H300' },
    { c: 'var(--line-blue)', d: 'M20 150 H120 C160 150 170 110 210 110 H300' },
    { c: 'var(--line-amber)', d: 'M20 150 H120 C160 150 170 190 210 190 H300' },
    { c: 'var(--line-red)', d: 'M20 150 H120 C160 150 170 240 210 240 H300' },
  ]
  const stops = [60, 110, 190, 240]
  return (
    <svg className="hero-art" viewBox="0 0 320 300" aria-hidden>
      {lines.map((l) => (
        <path key={l.c} d={l.d} stroke={l.c} strokeWidth="7" fill="none" strokeLinecap="round" />
      ))}
      <path d="M20 150 H122" stroke="var(--line-ink)" strokeWidth="7" strokeLinecap="round" />
      {[20, 55, 90].map((x) => (
        <circle key={x} cx={x} cy="150" r="7" fill="var(--bg)" stroke="var(--line-ink)" strokeWidth="4" />
      ))}
      {stops.map((y, i) =>
        [235, 270, 300].map((x, j) => (
          <circle
            key={`${y}-${x}`}
            cx={x}
            cy={y}
            r="6"
            fill={j === 0 ? lines[i].c : 'var(--bg)'}
            stroke={lines[i].c}
            strokeWidth="4"
          />
        )),
      )}
    </svg>
  )
}

export default function Home({ active, onGo, onTopic, onRoute }: HomeProps) {
  // progress is written by Learn; re-read whenever home is shown
  const [done, setDone] = useState<Record<string, boolean>>(loadDone)
  useEffect(() => {
    if (active) setDone(loadDone())
  }, [active])

  return (
    <section className={'panel home' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="hero">
        <div className="hero-text">
          <h1>
            Learn how money and markets work. <span>Then drill it until it's fast.</span>
          </h1>
          <p className="hero-sub">
            {PATHWAYS.length} study pathways break finance and quant into {STOP_COUNT} bite-sized
            topics and {TERM_COUNT} key terms, each with an everyday example and worked problems.
            Then see what quant traders, researchers and developers need, and drill it with timed
            practice.
          </p>
          <div className="hero-cta">
            <button type="button" className="btn" onClick={() => onGo('learn')}>
              Start learning
            </button>
            <button type="button" className="btn ghost" onClick={() => onGo(DRILLS[0].id)}>
              Practice a drill
            </button>
          </div>
        </div>
        <HeroArt />
      </div>

      <section className="home-section">
        <div className="home-section-head">
          <div>
            <h2>Where to start</h2>
            <p>
              Follow the line from no background to interview-ready, or jump in wherever you
              already are. Each step picks up at your next unfinished topic.
            </p>
          </div>
          <button type="button" className="link-btn" onClick={() => onGo('learn')}>
            Full roadmap →
          </button>
        </div>
        <StudyRoute
          done={done}
          onPathway={(id) => {
            const p = PATHWAYS.find((x) => x.id === id)!
            onTopic((nextStop(p, done) ?? p.stops[0]).id)
          }}
          onGo={onGo}
        />
        <div className="pw-grid">
          {PATHWAYS.map((p) => {
            const n = doneIn(p, done)
            const next = nextStop(p, done)
            return (
              <article key={p.id} className="pw-card">
                <div className="pw-card-top">
                  <PathwayMark pathway={p} />
                  <span className={'pw-level ' + p.level.toLowerCase()}>{p.level}</span>
                </div>
                <span className="pw-step">{routeLabel(p.id)}</span>
                <h3>{p.title}</h3>
                <p>{p.tagline}</p>
                <span className="pw-progress">
                  <span className="pw-bar" aria-hidden>
                    <i style={{ width: `${Math.round((n / p.stops.length) * 100)}%` }} />
                  </span>
                  <span className="pw-count">
                    {n}/{p.stops.length} stops
                  </span>
                </span>
                <button
                  type="button"
                  className="pw-go"
                  onClick={() => onTopic((next ?? p.stops[0]).id)}
                >
                  {!next ? 'Review' : n ? `Continue: ${next.title}` : `Start: ${next.title}`} →
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="home-section">
        <div className="home-section-head">
          <div>
            <h2>Aiming for a quant job?</h2>
            <p>Three roles, three skill sets. See what each one does and what interviews test.</p>
          </div>
          <button type="button" className="link-btn" onClick={() => onGo('roles')}>
            Compare roles →
          </button>
        </div>
        <div className="role-grid">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              className="role-pick"
              style={{ '--c': `var(--line-${r.color})` } as CSSProperties}
              onClick={() => onRoute({ view: 'roles', role: r.id })}
            >
              <i aria-hidden />
              <b>{r.title}</b>
              <span>{r.oneLine}</span>
              <span className="role-core">
                {r.skills
                  .filter((k) => k.core)
                  .map((k) => k.name)
                  .join(' · ')}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="home-section-head">
          <div>
            <h2>How it works</h2>
          </div>
        </div>
        <ol className="steps">
          <li>
            <b>Learn the idea</b>
            <span>Each stop explains one idea in plain words, with an everyday example and the key terms.</span>
          </li>
          <li>
            <b>Work the examples</b>
            <span>Classic problems, walked through: the key move, the working, the answer.</span>
          </li>
          <li>
            <b>Drill it for speed</b>
            <span>Randomised, timed reps turn knowing it into doing it under pressure.</span>
          </li>
        </ol>
      </section>

      <section className="home-section">
        <div className="home-section-head">
          <div>
            <h2>Practice drills</h2>
            <p>Endless fresh questions, timed and scored. Number keys 1–7 jump straight in.</p>
          </div>
        </div>
        <div className="drill-grid">
          {DRILLS.map((d, i) => (
            <button key={d.id} type="button" className="drill-card" onClick={() => onGo(d.id)}>
              <span className="drill-skill">{d.skill}</span>
              <b>{d.label}</b>
              <span className="drill-blurb">{d.blurb}</span>
              <span className="drill-key" aria-hidden>
                {i + 1}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-band">
        <div>
          <h2>Interviewing at a trading firm?</h2>
          <p>
            See which skills each firm's assessments lean on, from Optiver's online assessment to
            Jane Street's puzzles, and drill exactly those.
          </p>
        </div>
        <button type="button" className="btn" onClick={() => onGo('firms')}>
          Prep by firm →
        </button>
      </section>
    </section>
  )
}
