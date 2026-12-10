import type { Role } from '../careers/roleData'

/**
 * The Learn roadmap: one top-down tree whose nodes are pathway tracks. Each node
 * has a single parent so every connector is a straight elbow; softer
 * prerequisites go in `also` and show when a node is selected. Coordinates are
 * hand-placed on a 910-wide grid (node centres, rows of ~100px) to keep lines
 * from crossing. Progress and topic counts come from the pathway data.
 */

export interface RoadNode {
  id: string
  /** Pathway id, or 'careers' for the final node. */
  pathway: string
  /** Track id within the pathway; absent for the careers node. */
  track?: string
  /** Short label for the node (full track names stay on the pathway page). */
  label: string
  x: number
  row: number
  /** One parent for a normal node; several only for the closing merge. */
  parents: string[]
  /** What you can do after finishing this node. */
  goal: string
  also?: string
}

export const ROAD: RoadNode[] = [
  { id: 'mcore', pathway: 'money', track: 'core', label: 'Money basics', x: 390, row: 0, parents: [], goal: 'Make everyday money decisions: compounding, debt, inflation and saving.' },
  { id: 'invest', pathway: 'money', track: 'invest', label: 'Invest', x: 65, row: 1, parents: ['mcore'], goal: 'Build a cheap, diversified long-term portfolio and keep it on track.' },
  { id: 'protect', pathway: 'money', track: 'protect', label: 'Protect & plan', x: 195, row: 1, parents: ['mcore'], goal: 'Use retirement accounts, taxes, insurance and loans to your advantage.' },
  { id: 'mkcore', pathway: 'markets', track: 'core', label: 'How markets work', x: 325, row: 1, parents: ['mcore'], goal: 'Explain what stocks, bonds and funds are, and how a trade actually happens.' },
  { id: 'algebra', pathway: 'math', track: 'core', label: 'Algebra', x: 650, row: 1, parents: ['mcore'], goal: 'Handle functions, logs and series without slowing down.' },
  { id: 'stocks', pathway: 'markets', track: 'stocks', label: 'Stocks', x: 195, row: 2, parents: ['mkcore'], goal: 'Read earnings and P/E, and judge CAPM and market efficiency.' },
  { id: 'bonds', pathway: 'markets', track: 'bonds', label: 'Bonds', x: 325, row: 2, parents: ['mkcore'], goal: 'Price a bond and explain duration and credit spreads.' },
  { id: 'deriv', pathway: 'markets', track: 'derivatives', label: 'Derivatives', x: 455, row: 2, parents: ['mkcore'], goal: 'Explain futures, options, implied vol and swaps, and what each one hedges.' },
  { id: 'calc', pathway: 'math', track: 'calc', label: 'Calculus', x: 585, row: 2, parents: ['algebra'], goal: 'Differentiate, optimise and approximate, by hand and numerically.' },
  { id: 'prob', pathway: 'math', track: 'prob', label: 'Probability', x: 715, row: 2, parents: ['algebra'], goal: 'Model dice, cards, Markov chains and the distributions that come up again and again.' },
  { id: 'stmt', pathway: 'company', track: 'core', label: 'Statements', x: 65, row: 3, parents: ['stocks'], goal: 'Read an income statement, balance sheet and cash flow statement.' },
  { id: 'macro', pathway: 'macro', track: 'core', label: 'Macro: core', x: 325, row: 3, parents: ['bonds'], goal: 'Follow inflation, central banks and government budgets in the news.' },
  { id: 'linalg', pathway: 'math', track: 'linalg', label: 'Linear algebra', x: 585, row: 3, parents: ['calc'], goal: 'Work with matrices, covariance and PCA.' },
  { id: 'stats', pathway: 'math', track: 'stats', label: 'Statistics', x: 715, row: 3, parents: ['prob'], goal: 'Describe data, test ideas and update beliefs honestly.' },
  { id: 'ratios', pathway: 'company', track: 'ratios', label: 'Ratios', x: 65, row: 4, parents: ['stmt'], goal: 'Judge profitability and balance-sheet risk from a few ratios.' },
  { id: 'rates', pathway: 'macro', track: 'rates', label: 'Rates & bonds', x: 195, row: 4, parents: ['macro'], goal: 'Read the yield curve and tell real from nominal rates.' },
  { id: 'fx', pathway: 'macro', track: 'global', label: 'Currencies', x: 325, row: 4, parents: ['macro'], goal: 'Explain exchange rates, carry trades and trade balances.' },
  { id: 'cycles', pathway: 'macro', track: 'cycles', label: 'Cycles', x: 455, row: 4, parents: ['macro'], goal: 'Connect the business cycle and interest rates to stock prices.' },
  { id: 'qbase', pathway: 'quant', track: 'base', label: 'Quant foundations', x: 715, row: 4, parents: ['stats'], goal: 'Solve the expected-value, Bayes and counting questions every interview asks.', also: 'Derivatives' },
  { id: 'val', pathway: 'company', track: 'valuation', label: 'Valuation', x: 65, row: 5, parents: ['ratios'], goal: 'Value a company with multiples and a DCF.' },
  { id: 'trader', pathway: 'quant', track: 'trader', label: 'Trader', x: 585, row: 5, parents: ['qbase'], goal: 'Make markets, size bets, manage risk and think in options.', also: 'Derivatives, Rates & bonds' },
  { id: 'research', pathway: 'quant', track: 'research', label: 'Researcher', x: 715, row: 5, parents: ['qbase'], goal: 'Find a signal, test it honestly, model volatility and price derivatives.', also: 'Calculus, Linear algebra' },
  { id: 'dev', pathway: 'quant', track: 'dev', label: 'Developer', x: 845, row: 5, parents: ['qbase'], goal: 'Write fast C++, design low-latency systems and pass the coding round.', also: 'How markets work' },
  { id: 'careers', pathway: 'careers', label: 'Roles & firm prep', x: 715, row: 6, parents: ['trader', 'research', 'dev'], goal: 'Pick a role, learn what each kind of firm tests, and drill it.' },
]

/** Nodes each role needs, highlighted by the role filter. */
export const ROAD_ROLES: Record<Role['id'], string[]> = {
  trader: ['mcore', 'mkcore', 'bonds', 'deriv', 'macro', 'rates', 'algebra', 'prob', 'stats', 'qbase', 'trader', 'careers'],
  researcher: ['mcore', 'mkcore', 'stocks', 'deriv', 'algebra', 'calc', 'linalg', 'prob', 'stats', 'qbase', 'research', 'careers'],
  developer: ['mcore', 'mkcore', 'algebra', 'prob', 'stats', 'qbase', 'dev', 'careers'],
}

/** Line colour per pathway on the roadmap (one colour per pathway, unlike the per-track maps). */
export const ROAD_COLOR: Record<string, string> = {
  money: 'var(--line-green)',
  markets: 'var(--line-amber)',
  math: 'var(--line-violet)',
  company: 'var(--line-blue)',
  macro: 'var(--line-ink)',
  quant: 'var(--line-red)',
  careers: 'var(--text)',
}

/** Layout constants shared by the component and the overlap test. */
export const ROAD_W = 910
export const NODE_W = 116
export const NODE_H = 56
export const ROW_H = 98
export const rowY = (row: number) => 14 + row * ROW_H
export const ROAD_H = rowY(Math.max(...ROAD.map((n) => n.row))) + NODE_H + 4
