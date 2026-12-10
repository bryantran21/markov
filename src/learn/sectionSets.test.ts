import { describe, expect, it } from "vitest";
import { findStop, PATHWAYS } from "./data";
import { SECTION_SETS } from "./sectionSets";

describe("section interview sets", () => {
  it("belong to real tracks", () => {
    for (const key of Object.keys(SECTION_SETS)) {
      const [pid, tid] = key.split("/");
      const p = PATHWAYS.find((x) => x.id === pid);
      expect(p, key).toBeTruthy();
      expect(p!.tracks[tid], key).toBeTruthy();
    }
  });
  it("link only to topics that exist and have hints and an answer", () => {
    for (const [key, set] of Object.entries(SECTION_SETS)) {
      expect(set.length, key).toBeGreaterThanOrEqual(3);
      for (const q of set) {
        expect(q.uses.length, q.question).toBeGreaterThan(0);
        for (const id of q.uses)
          expect(findStop(id), `${key}: ${id}`).toBeTruthy();
        expect(
          q.hints.every((h) => h.length > 5) && q.answer.length > 0,
          q.question,
        ).toBe(true);
      }
    }
  });
});
