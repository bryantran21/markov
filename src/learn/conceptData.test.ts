import { describe, expect, it } from 'vitest'
import { CONCEPT_KINDS, CONCEPTS, wikiUrl } from './conceptData'
import { allTerms, findStop } from './data'

const norm = (t: string) => t.toLocaleLowerCase('en').replace(/[’']/g, "'").trim()

describe('named concepts', () => {
  it('have unique names that do not repeat a topic term', () => {
    const names = CONCEPTS.map((c) => norm(c.term))
    expect(new Set(names).size).toBe(names.length)
    const topicTerms = new Set(allTerms().map((t) => norm(t.term)))
    for (const n of names) expect(topicTerms.has(n), n).toBe(false)
  })

  it('point at real topics, use known kinds, and carry a one-line definition', () => {
    const kinds = new Set(CONCEPT_KINDS.map((k) => k.id))
    for (const c of CONCEPTS) {
      expect(kinds.has(c.kind), c.term).toBe(true)
      if (c.stop) expect(findStop(c.stop), `${c.term} → ${c.stop}`).not.toBeNull()
      expect(c.def.length, c.term).toBeGreaterThan(10)
      expect(c.def.length, c.term).toBeLessThan(140)
    }
  })

  it('builds encoded Wikipedia links', () => {
    expect(wikiUrl("Bayes'_theorem")).toBe('https://en.wikipedia.org/wiki/Bayes%27_theorem')
    expect(wikiUrl('Cauchy–Schwarz_inequality')).toContain('Cauchy%E2%80%93Schwarz')
  })
})
