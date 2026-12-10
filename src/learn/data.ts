import quant from './quant.json'
import money from './money.json'
import markets from './markets.json'
import company from './company.json'
import macro from './macro.json'
import math from './math.json'
import type { Pathway, Stop } from './types'
import type { ConceptKind } from './conceptData'

/**
 * All pathways, in display order: the suggested study route first, then the side
 * lines. Add a JSON file and list it here to ship a new one. Stop ids must be
 * unique across every pathway, since #learn/<id> links name only the stop.
 */
export const PATHWAYS = [money, markets, math, quant, company, macro] as Pathway[]

/** The suggested order through the pathways, from no background to interview-ready. */
export const STUDY_ROUTE = ['money', 'markets', 'math', 'quant'] as const
/** Pathways off the main route: core for finance roles, optional for quant ones. */
export const SIDE_LINES = ['company', 'macro'] as const

/** "Step 2" for pathways on the route, "Side line" for the rest. */
export const routeLabel = (id: string): string => {
  const i = (STUDY_ROUTE as readonly string[]).indexOf(id)
  return i >= 0 ? `Step ${i + 1}` : 'Side line'
}

/** The pathway and stop a stop id belongs to. */
export function findStop(id: string): { pathway: Pathway; stop: Stop } | null {
  for (const pathway of PATHWAYS) {
    const stop = pathway.stops.find((s) => s.id === id)
    if (stop) return { pathway, stop }
  }
  return null
}

/** CSS colour for a track's line (themed via --line-* variables). */
export const lineVar = (p: Pathway, track: string) => `var(--line-${p.tracks[track].color})`

export const branchesOf = (p: Pathway): string[] =>
  Object.keys(p.tracks).filter((t) => t !== p.trunk)

/** Stops shown for a track filter: the trunk is always included. */
export const visibleStops = (p: Pathway, filter: string): Stop[] =>
  p.stops.filter((s) => filter === 'all' || s.track === p.trunk || s.track === filter)

/** 1-based position of a stop within its own track (the number on its dot). */
export const stopNumber = (p: Pathway, stop: Stop): number =>
  p.stops.filter((s) => s.track === stop.track).indexOf(stop) + 1

export interface GlossaryEntry {
  pathwayId: string
  term: string
  def: string
  stopId: string
  stopTitle: string
  track: string
  /** Set for named ideas (theorems, models, jargon) rather than a topic's own terms. */
  kind?: ConceptKind
  /** Outside reading for a named idea. */
  url?: string
}

const sortKey = (s: string) => s.toLocaleLowerCase('en').replace(/^[^\p{L}\p{N}]+/u, '')

/** Every key term across a pathway, A–Z. */
export function glossary(p: Pathway): GlossaryEntry[] {
  return p.stops
    .flatMap((s) =>
      s.terms.map((t) => ({ ...t, pathwayId: p.id, stopId: s.id, stopTitle: s.title, track: s.track })),
    )
    .sort(byTerm)
}

/** A–Z by term; non-A–Z terms (2 SD rule, α, β) form one '#' group at the top. */
function byTerm(a: GlossaryEntry, b: GlossaryEntry): number {
  const sym = (t: string) => (glossaryLetter(t) === '#' ? 0 : 1)
  return sym(a.term) - sym(b.term) || sortKey(a.term).localeCompare(sortKey(b.term), 'en')
}

/** Letter a glossary entry is filed under; anything not A–Z goes under '#'. */
export const glossaryLetter = (term: string): string => {
  const c = sortKey(term).charAt(0).toUpperCase()
  return /[A-Z]/.test(c) ? c : '#'
}

/** Sort any glossary entries A–Z with the glossary's rules. */
export const sortGlossary = (entries: GlossaryEntry[]): GlossaryEntry[] => [...entries].sort(byTerm)

/** Every key term across several pathways, A–Z (same order rules as glossary). */
export function allTerms(pathways: Pathway[] = PATHWAYS): GlossaryEntry[] {
  return pathways.flatMap(glossary).sort(byTerm)
}

/** Terms whose name or definition contains every word of the query. */
export function filterTerms(entries: GlossaryEntry[], query: string): GlossaryEntry[] {
  const words = query.toLocaleLowerCase('en').split(/\s+/).filter(Boolean)
  if (!words.length) return entries
  return entries.filter((g) => {
    const t = `${g.term} ${g.def}`.toLocaleLowerCase('en')
    return words.every((w) => t.includes(w))
  })
}

/* ---------- progress (localStorage, same qd- namespace as stats) ---------- */

/** How many of a pathway's stops are ticked done. */
export const doneIn = (p: Pathway, done: Record<string, boolean>): number =>
  p.stops.filter((s) => done[progressKey(p.id, s.id)]).length

/** The first stop not yet done, in reading order (trunk first); null when finished. */
export const nextStop = (p: Pathway, done: Record<string, boolean>): Stop | null =>
  p.stops.find((s) => !done[progressKey(p.id, s.id)]) ?? null

const DONE_KEY = 'qd-learn-done'

export const progressKey = (pathwayId: string, stopId: string) => `${pathwayId}:${stopId}`

export function loadDone(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(DONE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {}
  } catch {
    return {}
  }
}

export function saveDone(done: Record<string, boolean>): void {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(done))
  } catch {
    // private mode or full storage: progress just won't persist
  }
}
