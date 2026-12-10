import { describe, expect, it } from 'vitest'
import { NODE_W, ROAD, ROAD_COLOR, ROAD_ROLES, ROAD_W } from './roadmapData'
import { PATHWAYS } from './data'
import { ROLES } from '../careers/roleData'

describe('roadmap', () => {
  const ids = new Set(ROAD.map((n) => n.id))

  it('has unique ids, one root, and real parents', () => {
    expect(ids.size).toBe(ROAD.length)
    expect(ROAD.filter((n) => n.parents.length === 0)).toHaveLength(1)
    for (const n of ROAD) for (const p of n.parents) expect(ids.has(p), `${n.id} ← ${p}`).toBe(true)
  })

  it('every node sits below its parents', () => {
    const row = Object.fromEntries(ROAD.map((n) => [n.id, n.row]))
    for (const n of ROAD) for (const p of n.parents) expect(row[p], n.id).toBeLessThan(n.row)
  })

  it('covers every track of every pathway exactly once', () => {
    const want = PATHWAYS.flatMap((p) => Object.keys(p.tracks).map((t) => `${p.id}/${t}`)).sort()
    const got = ROAD.filter((n) => n.track).map((n) => `${n.pathway}/${n.track}`).sort()
    expect(got).toEqual(want)
  })

  it('nodes fit the canvas and never overlap within a row', () => {
    for (const n of ROAD) {
      expect(n.x - NODE_W / 2, n.id).toBeGreaterThanOrEqual(0)
      expect(n.x + NODE_W / 2, n.id).toBeLessThanOrEqual(ROAD_W)
      for (const m of ROAD)
        if (m !== n && Math.abs(m.row - n.row) < 0.5) expect(Math.abs(m.x - n.x), `${n.id}/${m.id}`).toBeGreaterThanOrEqual(NODE_W + 8)
    }
  })

  it('every pathway has a colour, and role paths name real nodes for every role', () => {
    for (const n of ROAD) expect(ROAD_COLOR[n.pathway], n.pathway).toBeDefined()
    expect(Object.keys(ROAD_ROLES).sort()).toEqual(ROLES.map((r) => r.id).sort())
    for (const list of Object.values(ROAD_ROLES)) for (const id of list) expect(ids.has(id), id).toBe(true)
  })
})
