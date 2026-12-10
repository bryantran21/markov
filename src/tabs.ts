/** Top-level sections of the app, in nav order. */
export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'practice', label: 'Practice' },
  { id: 'careers', label: 'Careers' },
  { id: 'progress', label: 'Progress' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']

/** Practice drills, in sub-nav order (number keys 1–7 follow this order). */
export const DRILLS = [
  {
    id: 'seq',
    label: 'Sequences',
    skill: 'Pattern spotting',
    blurb: 'Find the next term, including fraction sequences.',
  },
  {
    id: 'prob',
    label: 'Beat the Odds',
    skill: 'Probability & EV',
    blurb: 'Timed multiple choice on odds, expected value and counting.',
  },
  {
    id: 'like',
    label: 'Likelihood',
    skill: 'Probability intuition',
    blurb: 'Rank outcomes from most to least likely.',
  },
  {
    id: 'intv',
    label: 'Intervals',
    skill: 'Estimation',
    blurb: 'Bracket a quantity; tighter intervals that still hit score more.',
  },
  {
    id: 'ob',
    label: 'Orderbooks',
    skill: 'Arbitrage',
    blurb: 'Trade cards and bundles so every position nets out at a profit.',
  },
  {
    id: 'zap',
    label: 'Zap',
    skill: 'Focus & reflexes',
    blurb: 'Switch between two quick yes/no tasks against the clock.',
  },
  {
    id: 'arith',
    label: 'Arithmetic',
    skill: 'Mental math',
    blurb: 'Zetamac-style speed arithmetic with your own ranges.',
  },
] as const

export type DrillId = (typeof DRILLS)[number]['id']

export const DRILL_IDS: DrillId[] = DRILLS.map((d) => d.id)

export const isDrill = (id: string): id is DrillId => (DRILL_IDS as string[]).includes(id)

export const drillLabel = (id: DrillId): string => DRILLS.find((d) => d.id === id)?.label ?? id

/** Pages that aren't drills; some sections hold more than one (shown as sub-tabs). */
export const PAGES = {
  home: { section: 'home', label: 'Home' },
  learn: { section: 'learn', label: 'Roadmap' },
  terms: { section: 'learn', label: 'Key terms' },
  resources: { section: 'learn', label: 'Free resources' },
  roles: { section: 'careers', label: 'Roles' },
  industry: { section: 'careers', label: 'Firm types' },
  firms: { section: 'careers', label: 'Prep by firm' },
  progress: { section: 'progress', label: 'Progress' },
} as const satisfies Record<string, { section: SectionId; label: string }>

export type PageId = keyof typeof PAGES

/** What's on screen: a page, or one specific drill (inside Practice). */
export type View = PageId | DrillId

export const sectionOf = (v: View): SectionId => (isDrill(v) ? 'practice' : PAGES[v].section)

/** The pages listed as sub-tabs of a section (empty when it has just one). */
export const pagesIn = (s: SectionId): PageId[] => {
  const ids = (Object.keys(PAGES) as PageId[]).filter((id) => PAGES[id].section === s)
  return ids.length > 1 ? ids : []
}
