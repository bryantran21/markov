import { describe, expect, it } from 'vitest'
import { DATA_SOURCES } from './dataSources'

describe('market data sources', () => {
  it('have unique https links and say what is free', () => {
    expect(new Set(DATA_SOURCES.map((d) => d.url)).size).toBe(DATA_SOURCES.length)
    for (const d of DATA_SOURCES) {
      expect(d.url, d.name).toMatch(/^https:\/\/[\w.-]+\//)
      expect(d.free.length, d.name).toBeGreaterThan(5)
    }
  })
})
