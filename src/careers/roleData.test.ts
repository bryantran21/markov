import { describe, expect, it } from 'vitest'
import { ROLES } from './roleData'
import { findStop, PATHWAYS } from '../learn/data'
import { DRILL_IDS } from '../tabs'

describe('roles', () => {
  const quant = PATHWAYS.find((p) => p.id === 'quant')!

  it.each(ROLES.map((r) => [r.id, r] as const))('%s points at real topics, drills and a quant branch', (_, r) => {
    expect(quant.tracks[r.track], r.track).toBeDefined()
    expect(r.skills.some((s) => s.core)).toBe(true)
    for (const s of r.skills) {
      expect(s.stops.length + s.drills.length, s.name).toBeGreaterThan(0)
      for (const id of s.stops) expect(findStop(id), `${s.name}: ${id}`).not.toBeNull()
      for (const d of s.drills) expect(DRILL_IDS).toContain(d)
    }
    for (const res of r.resources) expect(res.url).toMatch(/^https:\/\//)
  })

  it('role ids are unique', () => {
    expect(new Set(ROLES.map((r) => r.id)).size).toBe(ROLES.length)
  })
})
