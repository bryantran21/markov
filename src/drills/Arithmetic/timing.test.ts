import { describe, expect, it } from 'vitest'
import { byOp, medianMs, slowest, secs, type Solve } from './timing'

const s = (op: Solve['op'], ms: number, solved = true): Solve => ({ text: op, answer: 0, op, ms, solved })

describe('arithmetic timing', () => {
  const run = [s('add', 1000), s('add', 3000), s('mul', 5000), s('div', 2000), s('mul', 9000, false)]

  it('averages each operation over solved questions only', () => {
    expect(byOp(run)).toEqual([
      { op: 'add', count: 2, avgMs: 2000 },
      { op: 'mul', count: 1, avgMs: 5000 },
      { op: 'div', count: 1, avgMs: 2000 },
    ])
  })

  it('takes the median of solved times', () => {
    expect(medianMs(run)).toBe(2500)
    expect(medianMs([])).toBe(0)
  })

  it('lists the slowest first, including an unfinished question', () => {
    expect(slowest(run, 2).map((x) => x.ms)).toEqual([9000, 5000])
  })

  it('formats seconds to one decimal', () => {
    expect(secs(1234)).toBe('1.2s')
  })
})
