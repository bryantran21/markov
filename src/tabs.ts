/** Every top-level view in the app, in nav order (number keys follow this order; 0 is the 10th). */
export const TABS = [
  { id: 'firms', label: 'Firms' },
  { id: 'learn', label: 'Learn' },
  { id: 'seq', label: 'Sequences' },
  { id: 'prob', label: 'Beat the Odds' },
  { id: 'like', label: 'Likelihood' },
  { id: 'intv', label: 'Intervals' },
  { id: 'ob', label: 'Orderbooks' },
  { id: 'zap', label: 'Zap' },
  { id: 'arith', label: 'Arithmetic' },
  { id: 'stats', label: 'Stats' },
] as const

export type TabId = (typeof TABS)[number]['id']

/** Tabs that are practice drills (not the directories or Stats). */
export type DrillId = Exclude<TabId, 'firms' | 'learn' | 'stats'>

export const DRILL_IDS = TABS.map((t) => t.id).filter(
  (id): id is DrillId => id !== 'firms' && id !== 'learn' && id !== 'stats',
)

export const tabLabel = (id: TabId): string => TABS.find((t) => t.id === id)?.label ?? id
