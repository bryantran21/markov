import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { allTerms, filterTerms, glossaryLetter, lineVar, PATHWAYS } from './data'

interface TermsProps {
  active: boolean
  /** Pathway to filter to, from a #terms/<pathway> link; a new object re-applies it. */
  target: { pathway: string | null } | null
  /** Open the topic that explains a term. */
  onTopic: (stopId: string) => void
}

const ALL = allTerms()
const titleOf = (id: string) => PATHWAYS.find((p) => p.id === id)?.title ?? id

/** Key terms A–Z across every pathway, filterable by pathway or by text. */
export default function Terms({ active, target, onTopic }: TermsProps) {
  const [pathway, setPathway] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (target) setPathway(target.pathway && PATHWAYS.some((p) => p.id === target.pathway) ? target.pathway : null)
  }, [target])

  const choose = (id: string | null) => {
    setPathway(id)
    history.replaceState(null, '', id ? `#terms/${id}` : '#terms')
  }

  const shown = useMemo(
    () => filterTerms(pathway ? ALL.filter((t) => t.pathwayId === pathway) : ALL, query),
    [pathway, query],
  )
  const letters = [...new Set(shown.map((t) => glossaryLetter(t.term)))]

  return (
    <section className={'panel terms' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="page-head">
        <h1 className="page-title">Key terms</h1>
        <p className="page-sub">
          Every term from every pathway, A–Z, in one line each. Tap the topic under a term to read
          it in context, with an example.
        </p>
      </div>

      <div className="tm-controls">
        <input
          type="search"
          className="tm-filter"
          placeholder={`Filter ${ALL.length} terms, e.g. yield`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter terms"
        />
        <div className="ln-filters" role="group" aria-label="Pathway">
          {[null, ...PATHWAYS.map((p) => p.id)].map((id) => (
            <button
              key={id ?? 'all'}
              type="button"
              aria-pressed={pathway === id}
              onClick={() => choose(id)}
            >
              {id ? titleOf(id) : 'All pathways'}
            </button>
          ))}
        </div>
      </div>

      {letters.length > 1 && (
        <nav className="tm-letters" aria-label="Jump to letter">
          {letters.map((l) => (
            <a
              key={l}
              href={`#terms`}
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(`tm-${l}`)?.scrollIntoView({ block: 'start' })
              }}
            >
              {l}
            </a>
          ))}
        </nav>
      )}

      {shown.length === 0 ? (
        <p className="hint">No terms match “{query}”.</p>
      ) : (
        <div className="tm-list">
          {letters.map((l) => (
            <section key={l} id={`tm-${l}`} className="tm-group">
              <h2>{l}</h2>
              <dl>
                {shown
                  .filter((t) => glossaryLetter(t.term) === l)
                  .map((t) => {
                    const p = PATHWAYS.find((x) => x.id === t.pathwayId)!
                    return (
                      <div key={`${t.pathwayId}:${t.stopId}:${t.term}`} className="tm-item">
                        <dt>{t.term}</dt>
                        <dd>
                          {t.def}
                          <a
                            href={`#learn/${t.stopId}`}
                            className="tm-where"
                            style={{ '--c': lineVar(p, t.track) } as CSSProperties}
                            onClick={(e) => {
                              e.preventDefault()
                              onTopic(t.stopId)
                            }}
                          >
                            <i aria-hidden />
                            {t.stopTitle}
                            {!pathway && <span> · {p.title}</span>}
                          </a>
                        </dd>
                      </div>
                    )
                  })}
              </dl>
            </section>
          ))}
        </div>
      )}
    </section>
  )
}
