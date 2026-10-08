import { describe, expect, it } from "vitest";
import { lateralGAt, longitudinalGAt, maxCorneringSpeedKph, sectionAt, sectionProgress, speedKphAt, totalLapDurationS, TRACK } from "../src/index.ts";
import { validateLogEntry, SECTIONS } from "@vantage/schemas";
import { mulberry32 } from "../src/index.ts";

describe("lap dynamics", () => {
  it("sectionAt steps through the lap in order and clamps", () => {
    expect(SECTIONS.map((_, i) => sectionAt(i))).toEqual(SECTIONS);
    expect(sectionAt(-1)).toBe("start"); expect(sectionAt(99)).toBe("finish");
  });
  it("sectionProgress is the fractional part, clamped to 0..1", () => {
    expect(sectionProgress(2.25)).toBeCloseTo(0.25);
    expect(sectionProgress(-1)).toBe(0); expect(sectionProgress(9)).toBeCloseTo(0, 5);
  });
  it("speedKphAt decreases smoothly through the braking section as progress advances", () => {
    expect(speedKphAt(2.05)).toBeGreaterThan(speedKphAt(2.45));
    expect(sectionAt(2.05)).toBe("braking"); expect(sectionAt(2.45)).toBe("braking");
  });
  it("maxCorneringSpeedKph grows with radius (sqrt law)", () => {
    expect(maxCorneringSpeedKph(100)).toBeGreaterThan(maxCorneringSpeedKph(50));
    expect(maxCorneringSpeedKph(100)).toBeCloseTo(maxCorneringSpeedKph(25) * 2, 0);
  });
  it("lateral g is higher at the tight apex than on a straight", () => {
    expect(lateralGAt(4)).toBeGreaterThan(lateralGAt(1));
  });
  it("longitudinal g is positive accelerating out of the apex and negative braking", () => {
    expect(longitudinalGAt(1)).toBeGreaterThan(0);
    expect(longitudinalGAt(2)).toBeLessThan(0);
  });
  it("totalLapDurationS sums every section's duration", () => {
    const sum = SECTIONS.reduce((a, s) => a + TRACK[s].durationS, 0);
    expect(totalLapDurationS()).toBeCloseTo(sum);
  });
});
describe("schemas + rng", () => {
  it("validators reject bad records", () => {
    expect(validateLogEntry({ id: "l1", section: "start", text: "note" })).toBe(true);
    expect(validateLogEntry({ id: "l1", section: "nope", text: "note" })).toBe(false);
  });
  it("rng repeats per seed", () => { const a = mulberry32(5), b = mulberry32(5); expect([a(), a()]).toEqual([b(), b()]); });
});
