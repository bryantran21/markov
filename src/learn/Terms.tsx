import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  allTerms,
  filterTerms,
  findStop,
  glossaryLetter,
  lineVar,
  PATHWAYS,
  sortGlossary,
  type GlossaryEntry,
} from './data'
import { CONCEPT_KINDS, CONCEPTS, wikiUrl, type ConceptKind } from './conceptData'

interface TermsProps {
  active: boolean
  /** Pathway to filter to, from a #terms/<pathway> link; a new object re-applies it. */
  target: { pathway: string | null } | null
  /** Open the topic that explains a term. */
  onTopic: (stopId: string) => void
}

type TypeFilter = 'all' | 'terms' | ConceptKind

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Named ideas as glossary entries, attached to the topic that explains them when there is one. */
const NAMED: GlossaryEntry[] = CONCEPTS.map((c) => {
  const found = c.stop ? findStop(c.stop) : null
  return {
    term: c.term,
    def: c.def,
    kind: c.kind,
    url: c.wiki ? wikiUrl(c.wiki) : undefined,
    pathwayId: found?.pathway.id ?? '',
    stopId: found?.stop.id ?? '',
    stopTitle: found?.stop.title ?? '',
    track: found?.stop.track ?? '',
  }
})
const ALL = sortGlossary([...allTerms(), ...NAMED])
const KIND_LABEL = Object.fromEntries(CONCEPT_KINDS.map((k) => [k.id, k.label])) as Record<ConceptKind, string>
const TYPES: { id: TypeFilter; label: string }[] = [
  { id: 'all', label: 'All types' },
  { id: 'terms', label: 'Topic terms' },
  ...CONCEPT_KINDS,
]

/** Key terms A–Z across every pathway, plus named theorems, models and jargon. */
export default function Terms({ active, target, onTopic }: TermsProps) {
  const [pathway, setPathway] = useState<string | null>(null)
  const [type, setType] = useState<TypeFilter>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (target) setPathway(target.pathway && PATHWAYS.some((p) => p.id === target.pathway) ? target.pathway : null)
  }, [target])

  const choose = (id: string | null) => {
    setPathway(id)
    history.replaceState(null, '', id ? `#terms/${id}` : '#terms')
  }

  const shown = useMemo(() => {
    const byType = ALL.filter((t) => (type === 'all' ? true : type === 'terms' ? !t.kind : t.kind === type))
    return filterTerms(pathway ? byType.filter((t) => t.pathwayId === pathway) : byType, query)
  }, [pathway, type, query])
  const letters = [...new Set(shown.map((t) => glossaryLetter(t.term)))]

  return (
    <section className={'panel terms' + (active ? ' active' : '')} aria-hidden={!active}>
      <div className="page-head">
        <h1 className="page-title">Key terms</h1>
        <p className="page-sub">
          Every term from every pathway, plus the theorems, models, ratios and market jargon worth
          knowing by name. One line each, A–Z; tap the topic under a term to read it in context.
        </p>
      </div>

      <div className="tm-controls">
        <input
          type="search"
          className="tm-filter"
          placeholder={`Filter ${ALL.length} terms, e.g. markov`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter terms"
        />
        <div className="ln-filters" role="group" aria-label="Pathway">
          {[null, ...PATHWAYS.map((p) => p.id)].map((id) => (
            <button key={id ?? 'all'} type="button" aria-pressed={pathway === id} onClick={() => choose(id)}>
              {id ? PATHWAYS.find((p) => p.id === id)!.title : 'All pathways'}
            </button>
          ))}
        </div>
        <div className="ln-filters tm-types" role="group" aria-label="Type">
          {TYPES.map((t) => (
            <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setType(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {letters.length > 1 && (
        <nav className="tm-letters" aria-label="Jump to letter">
          {letters.map((l) => (
            <a
              key={l}
              href="#terms"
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
                    const p = PATHWAYS.find((x) => x.id === t.pathwayId)
                    return (
                      <div key={`${t.kind ?? 'term'}:${t.stopId}:${t.term}`} className="tm-item">
                        <dt>
                          {t.term}
                          {t.kind && <span className="tm-kind">{KIND_LABEL[t.kind]}</span>}
                        </dt>
                        <dd>
                          {t.def}
                          <span className="tm-links">
                            {p && (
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
                            )}
                            {t.url && (
                              <a href={t.url} className="tm-wiki" {...external}>
                                Wikipedia ↗
                              </a>
                            )}
                          </span>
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
