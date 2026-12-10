import { FIRM_TYPES, INDUSTRY_TERMS } from './firmTypes'
import { FIRMS } from './firmData'
import type { View } from '../tabs'

interface IndustryProps {
  active: boolean
  onGo: (v: View) => void
}

/** Stations on the speed line, fastest first; banks span all of it. */
const SPEED = [
  { label: 'HFT', time: 'µs – minutes', id: 'hft' },
  { label: 'Market makers', time: 'seconds – days', id: 'market-maker' },
  { label: 'Hedge funds', time: 'days – months', id: 'multi-manager' },
  { label: 'Asset managers', time: 'months – years', id: 'asset-manager' },
]

/** Firms with a card on Prep by firm, so their chips can link there. */
const PREPPED = new Set(FIRMS.flatMap((f) => f.listedAs ?? [f.name]))

const jump = (id: string) => document.getElementById(`ft-${id}`)?.scrollIntoView({ block: 'start' })

/** How the quant industry is organised: the kinds of firm, how they differ, and who's who. */
export default function Industry({ active, onGo }: IndustryProps) {
  return (
    <section className={'panel industry' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="page-head">
        <h1 className="page-title">Firm types</h1>
        <p className="page-sub">
          Quant jobs sit in a handful of kinds of firm. The big differences are how fast they trade,
          whether they provide liquidity or take it, whose money they run, and how pay is tied to
          results. Knowing which is which tells you what a firm will test and what working there is
          like.
        </p>
      </div>

      <div className="ft-speed" aria-label="From fastest to slowest">
        <span className="ft-speed-end">Faster</span>
        <ol>
          {SPEED.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => jump(s.id)}>
                <i aria-hidden />
                <b>{s.label}</b>
                <span>{s.time}</span>
              </button>
            </li>
          ))}
        </ol>
        <span className="ft-speed-end">Slower</span>
      </div>
      <p className="ft-speed-note">
        Banks work at every speed, serving clients rather than only investing their own money.
      </p>

      <div className="ft-grid">
        {FIRM_TYPES.map((t) => (
          <article key={t.id} id={`ft-${t.id}`} className="ft-card">
            <div className="ft-head">
              <h2>{t.name}</h2>
              <span className="ft-time">{t.speed}</span>
            </div>
            <p className="ft-what">{t.what}</p>
            <dl className="ft-facts">
              <div>
                <dt>Tests</dt>
                <dd>{t.skills}</dd>
              </div>
              <div>
                <dt>Roles</dt>
                <dd>{t.roles}</dd>
              </div>
              <div>
                <dt>Pay</dt>
                <dd>{t.pay}</dd>
              </div>
            </dl>
            <div className="ft-firms">
              {t.big.map((n) =>
                PREPPED.has(n) ? (
                  <button key={n} type="button" className="ft-firm big prepped" onClick={() => onGo('firms')}>
                    {n} →
                  </button>
                ) : (
                  <span key={n} className="ft-firm big">
                    {n}
                  </span>
                ),
              )}
              {t.others.map((n) => (
                <span key={n} className="ft-firm">
                  {n}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <h2 className="sub-h">Words you'll hear</h2>
      <dl className="ft-terms">
        {INDUSTRY_TERMS.map((t) => (
          <div key={t.term}>
            <dt>{t.term}</dt>
            <dd>{t.def}</dd>
          </div>
        ))}
      </dl>

      <p className="firm-disclaimer">
        Rough categories: many firms do several of these things and are filed under what they're
        best known for. Names are listed to help you orient, not ranked. Firms marked → have prep
        notes on Prep by firm.
      </p>
    </section>
  )
}
