import type { ArithOp } from './generator'

/** One question from a run: how long it was on screen before you got it. */
export interface Solve {
  text: string
  answer: number
  op: ArithOp
  ms: number
  /** False for the question still showing when time ran out. */
  solved: boolean
}

export interface OpSummary {
  op: ArithOp
  count: number
  avgMs: number
}

export const OP_SYMBOL: Record<ArithOp, string> = { add: '+', sub: '−', mul: '×', div: '÷' }
export const OP_NAME: Record<ArithOp, string> = {
  add: 'Addition',
  sub: 'Subtraction',
  mul: 'Multiplication',
  div: 'Division',
}

const ORDER: ArithOp[] = ['add', 'sub', 'mul', 'div']

/** Average time per operation, over solved questions only, in a fixed order. */
export function byOp(solves: Solve[]): OpSummary[] {
  return ORDER.flatMap((op) => {
    const done = solves.filter((s) => s.solved && s.op === op)
    if (!done.length) return []
    return [{ op, count: done.length, avgMs: done.reduce((t, s) => t + s.ms, 0) / done.length }]
  })
}

/** Median time of solved questions, or 0 when there are none. */
export function medianMs(solves: Solve[]): number {
  const t = solves
    .filter((s) => s.solved)
    .map((s) => s.ms)
    .sort((a, b) => a - b)
  if (!t.length) return 0
  const m = Math.floor(t.length / 2)
  return t.length % 2 ? t[m] : (t[m - 1] + t[m]) / 2
}

/** The n questions that took longest, slowest first. */
export function slowest(solves: Solve[], n: number): Solve[] {
  return [...solves].sort((a, b) => b.ms - a.ms).slice(0, n)
}

export const secs = (ms: number) => (ms / 1000).toFixed(1) + 's'
