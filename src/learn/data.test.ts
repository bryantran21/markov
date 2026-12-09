import { describe, expect, it } from 'vitest'
import { branchesOf, findStop, glossary, glossaryLetter, PATHWAYS, search, stopNumber, visibleStops } from './data'
import { DRILL_IDS } from '../tabs'

const LINE_COLORS = ['ink', 'red', 'blue', 'green', 'amber', 'violet']

describe.each(PATHWAYS.map((p) => [p.id, p] as const))('pathway %s', (_, p) => {
  const stopIds = new Set(p.stops.map((s) => s.id))

  it('has a trunk track, at least one branch, and valid line colours', () => {
    expect(p.tracks[p.trunk]).toBeDefined()
    expect(branchesOf(p).length).toBeGreaterThan(0)
    for (const t of Object.values(p.tracks)) expect(LINE_COLORS).toContain(t.color)
  })

  it('every stop is well formed, with a unique slug id', () => {
    expect(stopIds.size).toBe(p.stops.length)
    for (const s of p.stops) {
      expect(s.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(p.tracks[s.track], s.id).toBeDefined()
      expect(s.plain.length, s.id).toBeGreaterThan(20)
      expect(s.terms.length, s.id).toBeGreaterThan(0)
      expect(s.moments.length, s.id).toBeGreaterThan(0)
      for (const m of s.moments) {
        for (const f of ['question', 'source', 'move', 'walkthrough', 'answer'] as const) {
          expect(m[f].trim().length, `${s.id}: ${f}`).toBeGreaterThan(0)
        }
      }
    }
  })

  it('trunk stops come first, so branches split off after them', () => {
    const firstBranch = p.stops.findIndex((s) => s.track !== p.trunk)
    expect(p.stops.slice(firstBranch).every((s) => s.track !== p.trunk)).toBe(true)
  })

  it('drill links point at real stops and real drills', () => {
    for (const [stopId, drills] of Object.entries(p.drillLinks)) {
      expect(stopIds.has(stopId), stopId).toBe(true)
      for (const d of drills) expect(DRILL_IDS, `${stopId} → ${d}`).toContain(d)
    }
  })

  it('projects use known tracks; resources are https links', () => {
    for (const pr of p.projects) expect(p.tracks[pr.track], pr.title).toBeDefined()
    for (const r of p.resources) expect(r.url).toMatch(/^https:\/\//)
  })
})

describe('quant pathway helpers', () => {
  const p = PATHWAYS.find((x) => x.id === 'quant')!

  it('track filter always keeps the trunk', () => {
    const trader = visibleStops(p, 'trader')
    expect(trader.some((s) => s.track === 'base')).toBe(true)
    expect(trader.every((s) => s.track === 'base' || s.track === 'trader')).toBe(true)
    expect(visibleStops(p, 'all')).toHaveLength(p.stops.length)
  })

  it('numbers stops within their own track', () => {
    const firstTrader = p.stops.find((s) => s.track === 'trader')!
    expect(stopNumber(p, firstTrader)).toBe(1)
    expect(stopNumber(p, p.stops[0])).toBe(1)
  })

  it('glossary lists every term once, sorted A–Z ignoring leading symbols', () => {
    const g = glossary(p)
    expect(g).toHaveLength(p.stops.reduce((n, s) => n + s.terms.length, 0))
    expect(glossaryLetter('Arbitrage')).toBe('A')
    expect(glossaryLetter('β')).toBe('#')
    expect(glossaryLetter('2 SD rule')).toBe('#')
    // each letter heading appears once (no split '#' group)
    const letters = g.map((e) => glossaryLetter(e.term)).filter((l, i, a) => l !== a[i - 1])
    expect(new Set(letters).size).toBe(letters.length)
    expect(letters[0]).toBe('#')
  })

  it('search ranks title/term hits first and needs every word', () => {
    const r = search('kelly')
    expect(r.stops[0].stop.id).toBe('bet-sizing-and-kelly')
    expect(r.terms.some((t) => t.term === 'Kelly fraction')).toBe(true)
    expect(search('market making').stops.map((h) => h.stop.id)).toContain('making-a-market')
    expect(search('zzzz nothing').stops).toHaveLength(0)
    expect(search('   ').terms).toHaveLength(0)
  })
})

describe('all pathways', () => {
  it('stop ids are unique across every pathway, so #learn/<id> links are unambiguous', () => {
    const ids = PATHWAYS.flatMap((p) => p.stops.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(PATHWAYS.map((p) => p.id)).size).toBe(PATHWAYS.length)
  })

  it('findStop resolves a stop to its pathway', () => {
    expect(findStop('dcf')?.pathway.id).toBe('company')
    expect(findStop('yield-curve')?.pathway.id).toBe('macro')
    expect(findStop('nope')).toBeNull()
  })

  it('search spans pathways: one query finds topics in several', () => {
    const r = search('inflation')
    const pathways = new Set(r.stops.map((h) => h.pathway.id))
    expect(pathways.has('money')).toBe(true)
    expect(pathways.has('macro')).toBe(true)
    expect(search('basis point').terms.map((t) => t.pathwayId)).toEqual(
      expect.arrayContaining(['markets', 'macro']),
    )
  })
})
