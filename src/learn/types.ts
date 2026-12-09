import type { DrillId } from '../tabs'

/**
 * A learning pathway: one trunk track that everyone starts on, which splits
 * into branch tracks (drawn as a transit-line map). Content lives in JSON so new
 * pathways can be added without touching components; see quant.json.
 */

/** Palette slot for a track's line colour; each maps to a --line-* CSS variable. */
export type LineColor = 'ink' | 'red' | 'blue' | 'green' | 'amber' | 'violet'

export interface Track {
  name: string
  blurb: string
  color: LineColor
}

export interface Term {
  term: string
  def: string
}

/** A worked example: read-through, not a quiz. */
export interface Moment {
  question: string
  /** "Style of" label, never a quote of someone else's problem. */
  source: string
  /** The key trick, in one line. */
  move: string
  walkthrough: string
  answer: string
}

export interface Stop {
  /** Stable slug: used in links (#learn/<id>) and saved progress. */
  id: string
  track: string
  title: string
  tagline: string
  /** Optional short label for the route map. */
  short?: string
  plain: string
  terms: Term[]
  moments: Moment[]
  practice: string
}

export interface Project {
  title: string
  track: string
  blurb: string
}

export interface Resource {
  name: string
  url: string
  for: string
}

export interface Pathway {
  id: string
  title: string
  blurb: string
  /** Track id everyone starts on; the remaining tracks branch off it, in order. */
  trunk: string
  tracks: Record<string, Track>
  stops: Stop[]
  projects: Project[]
  resources: Resource[]
  /** Stop id → drills that train it. */
  drillLinks: Record<string, DrillId[]>
}
