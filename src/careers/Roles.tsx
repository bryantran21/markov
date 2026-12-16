import { useEffect, useState, type CSSProperties } from 'react'
import { findRole, GETTING_HIRED, ROLES } from './roleData'
import { findStop, PATHWAYS } from '../learn/data'
import type { Route } from '../route'
import { drillLabel, type View } from '../tabs'

interface RolesProps {
  active: boolean
  /** Role to show, from a #roles/<role> link; a new object re-applies it. */
  target: { role: string | null } | null
  onTopic: (stopId: string) => void
  onGo: (v: View) => void
  onRoute: (r: Route) => void
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const
const QUANT = PATHWAYS.find((p) => p.id === 'quant')!

/** Quant trader, researcher and developer: the job, the skills, and where to learn each here. */
export default function Roles({ active, target, onTopic, onGo, onRoute }: RolesProps) {
  const [roleId, setRoleId] = useState<string>(ROLES[0].id)
  const role = findRole(roleId) ?? ROLES[0]

  useEffect(() => {
    if (target?.role && findRole(target.role)) setRoleId(target.role)
  }, [target])

  const choose = (id: string) => {
    setRoleId(id)
    history.replaceState(null, '', `#roles/${id}`)
  }

  const branchStart = QUANT.stops.find((s) => s.track === role.track)!
  const style = { '--c': `var(--line-${role.color})` } as CSSProperties

  return (
    <section className={'panel roles' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="page-head">
        <h1 className="page-title">Quant roles</h1>
        <p className="page-sub">
          Trading firms hire three kinds of quant. Here's what each one does, the skills that get
          tested, and where to learn every one of them on this site.
        </p>
      </div>

      <div className="role-picker" role="tablist" aria-label="Role">
        {ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={r.id === role.id}
            className={'role-pick' + (r.id === role.id ? ' on' : '')}
            style={{ '--c': `var(--line-${r.color})` } as CSSProperties}
            onClick={() => choose(r.id)}
          >
            <i aria-hidden />
            <b>{r.title}</b>
            <span>{r.oneLine}</span>
          </button>
        ))}
      </div>

      <div className="role-body" style={style} role="tabpanel">
        <div className="role-intro">
          <div>
            <h2>The job</h2>
            <p>{role.job}</p>
          </div>
          <div>
            <h2>A day might include</h2>
            <ul className="role-day">
              {role.day.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="role-intro role-fit">
          <div>
            <h2>Typical backgrounds</h2>
            <p>{role.backgrounds}</p>
          </div>
          <div>
            <h2>Where it leads</h2>
            <p>{role.path}</p>
          </div>
        </div>

        <h2 className="sub-h">Skills that matter</h2>
        <div className="role-skills">
          {role.skills.map((s) => (
            <article key={s.name} className={'role-skill' + (s.core ? ' core' : '')}>
              <div className="role-skill-head">
                <b>{s.name}</b>
                <span className="role-tier">{s.core ? 'Core' : 'Useful'}</span>
              </div>
              <p>{s.why}</p>
              <div className="role-links">
                {s.stops.map((id) => (
                  <a
                    key={id}
                    href={`#learn/${id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      onTopic(id)
                    }}
                  >
                    {findStop(id)?.stop.title ?? id}
                  </a>
                ))}
                {s.drills.map((d) => (
                  <button key={d} type="button" onClick={() => onGo(d)}>
                    Drill: {drillLabel(d)}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="role-cols">
          <div>
            <h2 className="sub-h">What interviews test</h2>
            <ol className="role-rounds">
              {role.interviews.map((r) => (
                <li key={r.round}>
                  <b>{r.round}</b>
                  <span>{r.what}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="sub-h">Free resources</h2>
            <ul className="role-res">
              {role.resources.map((r) => (
                <li key={r.url}>
                  <a href={r.url} {...external}>
                    {r.name} ↗
                  </a>
                  <span>{r.for}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <h2 className="sub-h">Getting the interview</h2>
        <ul className="role-tips">
          {GETTING_HIRED.map((t) => (
            <li key={t.title}>
              <b>{t.title}</b>
              <span>{t.text}</span>
            </li>
          ))}
        </ul>

        <div className="home-band role-band">
          <div>
            <h2>Follow the {QUANT.tracks[role.track].name} line</h2>
            <p>
              The roadmap highlights every track this role needs, from money basics to the
              {' '}
              {QUANT.tracks[role.track].name.toLowerCase()} line itself.
            </p>
          </div>
          <div className="role-band-btns">
            <button
              type="button"
              className="btn"
              onClick={() => onRoute({ view: 'learn', stop: null, role: role.id })}
            >
              See this path on the roadmap →
            </button>
            <button type="button" className="btn ghost" onClick={() => onTopic(QUANT.stops[0].id)}>
              Start the foundations
            </button>
            <button type="button" className="btn ghost" onClick={() => onTopic(branchStart.id)}>
              Jump to {branchStart.title}
            </button>
            <button type="button" className="btn ghost" onClick={() => onGo('firms')}>
              Prep by firm
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
