/// <reference types="node" /> // this test reads public/logos from disk
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FIRMS } from './firmData'
import { FIRM_TYPES } from './firmTypes'
import { DRILL_IDS } from '../tabs'

const drillIds = new Set<string>(DRILL_IDS)

describe('FIRMS', () => {
  it('has unique ids', () => {
    expect(new Set(FIRMS.map((f) => f.id)).size).toBe(FIRMS.length)
  })

  it('every firm maps to at least one real drill, with no duplicates', () => {
    for (const f of FIRMS) {
      expect(f.drills.length).toBeGreaterThan(0)
      expect(new Set(f.drills).size).toBe(f.drills.length)
      for (const d of f.drills) expect(drillIds.has(d)).toBe(true)
    }
  })

  it('every firm has a short monogram and a distinct icon hue', () => {
    for (const f of FIRMS) {
      expect(f.mono.length).toBeGreaterThan(0)
      expect(f.mono.length).toBeLessThanOrEqual(3)
      expect(f.hue).toBeGreaterThanOrEqual(0)
      expect(f.hue).toBeLessThan(360)
    }
    expect(new Set(FIRMS.map((f) => f.hue)).size).toBe(FIRMS.length)
  })

  it('every referenced logo file exists in public/logos', () => {
    for (const f of FIRMS) {
      if (f.logo) expect(existsSync(`public/logos/${f.logo.file}`), f.logo.file).toBe(true)
    }
  })

  it('Optiver covers all six of its documented OA sections', () => {
    const optiver = FIRMS.find((f) => f.id === 'optiver')!
    expect(optiver.documented).toBe(true)
    expect(new Set(optiver.drills)).toEqual(new Set(['prob', 'seq', 'like', 'intv', 'ob', 'zap']))
  })

  it('every firm has a real type and appears under that type on the firm-types page', () => {
    for (const f of FIRMS) {
      expect(f.types.length, f.id).toBeGreaterThan(0)
      for (const name of f.listedAs ?? [f.name]) {
        const home = FIRM_TYPES.filter((t) => [...t.big, ...t.others].includes(name))
        expect(home.length, name).toBe(1)
        expect(f.types, name).toContain(home[0].id)
      }
    }
  })
})
