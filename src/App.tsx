import { useEffect, useRef, useState, type ReactNode } from 'react'
import Home from './home/Home'
import Firms from './firms/Firms'
import Industry from './firms/Industry'
import Learn from './learn/Learn'
import Terms from './learn/Terms'
import Resources from './learn/Resources'
import Roles from './careers/Roles'
import Sequences from './drills/Sequences/Sequences'
import BeatTheOdds from './drills/BeatTheOdds/BeatTheOdds'
import Likelihood from './drills/Likelihood/Likelihood'
import Intervals from './drills/Intervals/Intervals'
import Orderbooks from './drills/Orderbooks/Orderbooks'
import Zap from './drills/Zap/Zap'
import Arithmetic from './drills/Arithmetic/Arithmetic'
import Stats from './drills/Stats/Stats'
import { ThemeToggle } from './components/ThemeToggle'
import { SITE_NAME } from './brand'
import { hashFor, parseHash, routeOf, type Route } from './route'
import {
  DRILLS,
  drillLabel,
  isDrill,
  PAGES,
  pagesIn,
  SECTIONS,
  sectionOf,
  type DrillId,
  type PageId,
  type SectionId,
  type View,
} from './tabs'

// TODO: mock-test mode — run all sections back-to-back with per-section
// timers and a final scorecard (see the roadmap in README.md).

/** Outline icons for the section nav (24px grid, stroked with currentColor). */
const ICONS: Record<SectionId, ReactNode> = {
  home: <path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5Z" />,
  learn: (
    <>
      <path d="M3 12h7c3 0 3-6 6.5-6H21M10 12c3 0 3 6 6.5 6H21" />
      <circle cx="4" cy="12" r="1.6" />
      <circle cx="20" cy="6" r="1.6" />
      <circle cx="20" cy="18" r="1.6" />
    </>
  ),
  practice: (
    <>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 13.5V10M9.5 3h5M12 3v3.5" />
    </>
  ),
  careers: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />
    </>
  ),
  progress: <path d="M5 20v-8M12 20V5M19 20v-5M3 20h18" />,
}

const PAGE_TITLES: Record<PageId, string> = {
  home: `${SITE_NAME} — learn finance & quant, then drill it`,
  learn: `Roadmap · ${SITE_NAME}`,
  terms: `Key terms · ${SITE_NAME}`,
  resources: `Free resources · ${SITE_NAME}`,
  roles: `Quant roles · ${SITE_NAME}`,
  industry: `Firm types · ${SITE_NAME}`,
  firms: `Prep by firm · ${SITE_NAME}`,
  progress: `Progress · ${SITE_NAME}`,
}

/** Section label above a section's sub-tabs. */
const SECTION_LABEL = Object.fromEntries(SECTIONS.map((s) => [s.id, s.label])) as Record<SectionId, string>

const initialRoute = () => parseHash(location.hash)

export default function App() {
  const lastDrill = useRef<DrillId>(DRILLS[0].id)
  const viewOf = (r: Route): View =>
    r.view === 'practice' ? (r.drill ?? lastDrill.current) : r.view

  const [route, setRoute] = useState<Route>(initialRoute)
  const view = viewOf(route)
  const section = sectionOf(view)
  /** Route objects for pages that react to their argument; null while elsewhere. */
  const target = <V extends Route['view']>(v: V) =>
    route.view === v ? (route as Extract<Route, { view: V }>) : null

  useEffect(() => {
    if (isDrill(view)) lastDrill.current = view
    document.title = isDrill(view) ? `${drillLabel(view)} · Practice · ${SITE_NAME}` : PAGE_TITLES[view]
    // on narrow screens the sub-tabs scroll sideways: keep the current one in view
    const nav = document.querySelector<HTMLElement>('.subnav')
    const on = nav?.querySelector<HTMLElement>('button.on')
    if (nav && on) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.clientWidth) / 2
  }, [view])

  // back/forward and hand-edited URLs
  useEffect(() => {
    const h = () => {
      const r = parseHash(location.hash)
      setRoute(r)
      if (!(r.view === 'learn' && r.stop)) window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])

  /** Navigate, adding a history entry so Back returns here. */
  const nav = (r: Route) => {
    const hash = hashFor(r)
    if (hash !== location.hash) history.pushState(null, '', hash || location.pathname + location.search)
    setRoute(r)
    // a topic link scrolls itself into place; everything else starts at the top
    if (!(r.view === 'learn' && r.stop)) window.scrollTo({ top: 0 })
  }
  const go = (v: View) => nav(routeOf(v))
  const openTopic = (id: string) => nav({ view: 'learn', stop: id })

  const goSection = (s: SectionId) =>
    go(s === 'practice' ? lastDrill.current : s === 'careers' ? 'roles' : s)

  const subTabs: { id: View; label: string; title?: string }[] =
    section === 'practice'
      ? DRILLS.map((d, i) => ({ id: d.id, label: d.label, title: `${d.skill} · key ${i + 1}` }))
      : pagesIn(section).map((id) => ({ id, label: PAGES[id].label }))

  // number keys 1–7 jump to a drill, anywhere except inside a text field
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') return
      if (t.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return
      const i = Number(e.key) - 1
      if (/^[1-9]$/.test(e.key) && i < DRILLS.length) go(DRILLS[i].id)
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
    // go only touches refs, setters and the URL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <a
            className="brand"
            href="./"
            onClick={(e) => {
              e.preventDefault()
              go('home')
            }}
          >
            <img src={`${import.meta.env.BASE_URL}brand-mark.svg`} alt="" width={34} height={29} />
            <span>{SITE_NAME}</span>
          </a>
          <nav className="mainnav" aria-label="Sections">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={section === s.id ? 'on' : ''}
                aria-current={section === s.id ? 'page' : undefined}
                onClick={() => goSection(s.id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden>
                  {ICONS[s.id]}
                </svg>
                <span>{s.label}</span>
              </button>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main className="wrap">
        {subTabs.length > 0 && (
          <div className={'section-head' + (section === 'practice' ? ' narrow' : '')}>
            <p className="eyebrow">{SECTION_LABEL[section]}</p>
            <nav className="subnav" aria-label={SECTION_LABEL[section]}>
              {subTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={view === t.id ? 'on' : ''}
                  aria-current={view === t.id ? 'page' : undefined}
                  onClick={() => go(t.id)}
                  title={t.title}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* all panels stay mounted so scores and timers survive switching */}
        <Home active={view === 'home'} onGo={go} onTopic={openTopic} onRoute={nav} />
        <Learn active={view === 'learn'} target={target('learn')} onOpen={go} onRoute={nav} />
        <Terms active={view === 'terms'} target={target('terms')} onTopic={openTopic} />
        <Resources active={view === 'resources'} target={target('resources')} />

        <div className={'practice' + (section === 'practice' ? ' active' : '')}>
          <Sequences active={view === 'seq'} />
          <BeatTheOdds active={view === 'prob'} />
          <Likelihood active={view === 'like'} />
          <Intervals active={view === 'intv'} />
          <Orderbooks active={view === 'ob'} />
          <Zap active={view === 'zap'} />
          <Arithmetic active={view === 'arith'} />
          {section === 'practice' && (
            <p className="practice-keys">
              Keys: <span className="kbd-inline">1</span>–<span className="kbd-inline">7</span> switch
              drill · <span className="kbd-inline">enter</span> submit ·{' '}
              <span className="kbd-inline">←</span>/<span className="kbd-inline">→</span> in Zap
            </p>
          )}
        </div>

        <Roles active={view === 'roles'} target={target('roles')} onTopic={openTopic} onGo={go} onRoute={nav} />
        <Industry active={view === 'industry'} onGo={go} />
        <Firms active={view === 'firms'} onOpen={go} />
        <Stats active={view === 'progress'} onGo={go} />
      </main>
    </>
  )
}
