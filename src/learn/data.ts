import quant from './quant.json'
import money from './money.json'
import markets from './markets.json'
import company from './company.json'
import macro from './macro.json'
import type { Pathway, Stop } from './types'

/**
 * All pathways, in display order. Add a JSON file and list it here to ship a new
 * one. Stop ids must be unique across every pathway, since #learn/<id> links
 * name only the stop.
 */
export const PATHWAYS = [quant, money, markets, company, macro] as Pathway[]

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
}

const sortKey = (s: string) => s.toLocaleLowerCase('en').replace(/^[^\p{L}\p{N}]+/u, '')

/** Every key term across a pathway, A–Z. */
export function glossary(p: Pathway): GlossaryEntry[] {
  return p.stops
    .flatMap((s) =>
      s.terms.map((t) => ({ ...t, pathwayId: p.id, stopId: s.id, stopTitle: s.title, track: s.track })),
    )
    .sort((a, b) => {
      // non-A–Z terms (2 SD rule, α, β) form one '#' group at the top
      const sym = (t: string) => (glossaryLetter(t) === '#' ? 0 : 1)
      return sym(a.term) - sym(b.term) || sortKey(a.term).localeCompare(sortKey(b.term), 'en')
    })
}

/** Letter a glossary entry is filed under; anything not A–Z goes under '#'. */
export const glossaryLetter = (term: string): string => {
  const c = sortKey(term).charAt(0).toUpperCase()
  return /[A-Z]/.test(c) ? c : '#'
}

export interface StopHit {
  pathway: Pathway
  stop: Stop
}

export interface SearchResults {
  stops: StopHit[]
  terms: GlossaryEntry[]
}

/**
 * Find stops and key terms across every pathway. Every word must appear
 * somewhere; title and term matches rank above matches buried in body text.
 */
export function search(query: string, pathways: Pathway[] = PATHWAYS, limit = 8): SearchResults {
  const words = query.toLocaleLowerCase('en').split(/\s+/).filter(Boolean)
  if (!words.length) return { stops: [], terms: [] }
  const has = (text: string) => {
    const t = text.toLocaleLowerCase('en')
    return words.every((w) => t.includes(w))
  }

  const stops = pathways
    .flatMap((pathway) =>
      pathway.stops.map((stop) => {
        const head = `${stop.title} ${stop.tagline} ${stop.terms.map((t) => t.term).join(' ')}`
        const body = `${stop.plain} ${stop.terms.map((t) => t.def).join(' ')} ${stop.moments
          .map((m) => `${m.question} ${m.move}`)
          .join(' ')}`
        return { hit: { pathway, stop }, score: has(head) ? 2 : has(`${head} ${body}`) ? 1 : 0 }
      }),
    )
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.hit)

  const terms = pathways
    .flatMap(glossary)
    .filter((g) => has(`${g.term} ${g.def}`))
    .slice(0, limit)

  return { stops, terms }
}

/* ---------- progress (localStorage, same qd- namespace as stats) ---------- */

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
