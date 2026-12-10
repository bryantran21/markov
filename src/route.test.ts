import { describe, expect, it } from 'vitest'
import { hashFor, parseHash, routeOf } from './route'
import { DRILL_IDS, PAGES, type PageId } from './tabs'

describe('routes', () => {
  it('parses every page', () => {
    expect(parseHash('')).toEqual({ view: 'home' })
    expect(parseHash('#firms')).toEqual({ view: 'firms' })
    expect(parseHash('#industry')).toEqual({ view: 'industry' })
    expect(parseHash('#progress')).toEqual({ view: 'progress' })
    expect(parseHash('#learn')).toEqual({ view: 'learn', stop: null })
    expect(parseHash('#learn/dcf')).toEqual({ view: 'learn', stop: 'dcf' })
    expect(parseHash('#terms')).toEqual({ view: 'terms', pathway: null })
    expect(parseHash('#terms/macro')).toEqual({ view: 'terms', pathway: 'macro' })
    expect(parseHash('#resources/quant')).toEqual({ view: 'resources', pathway: 'quant' })
    expect(parseHash('#roles/trader')).toEqual({ view: 'roles', role: 'trader' })
    expect(parseHash('#practice')).toEqual({ view: 'practice', drill: null })
    expect(parseHash('#practice/zap')).toEqual({ view: 'practice', drill: 'zap' })
  })

  it('falls back safely on junk', () => {
    expect(parseHash('#nope')).toEqual({ view: 'home' })
    expect(parseHash('#practice/nope')).toEqual({ view: 'practice', drill: null })
    expect(parseHash('#learn/<script>')).toEqual({ view: 'learn', stop: null })
    expect(parseHash('#roles/a b')).toEqual({ view: 'roles', role: null })
  })

  it('round-trips every view and argument through its hash', () => {
    expect(hashFor({ view: 'home' })).toBe('')
    for (const v of Object.keys(PAGES) as PageId[]) expect(parseHash(hashFor(routeOf(v)))).toEqual(routeOf(v))
    for (const d of DRILL_IDS) expect(parseHash(hashFor(routeOf(d)))).toEqual({ view: 'practice', drill: d })
    for (const r of [
      { view: 'learn', stop: 'dcf' },
      { view: 'terms', pathway: 'money' },
      { view: 'resources', pathway: 'quant' },
      { view: 'roles', role: 'developer' },
    ] as const)
      expect(parseHash(hashFor(r))).toEqual(r)
  })
})
