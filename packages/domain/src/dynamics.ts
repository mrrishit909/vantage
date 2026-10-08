// VANTAGE: a deterministic synthetic lap with real (simplified) vehicle-dynamics formulas. Not real telemetry.
import { SECTIONS, type Section } from "@vantage/schemas";

export type SectionSpec = { radiusM: number; entryKph: number; exitKph: number; durationS: number };
const G = 9.81, MU = 1.6; // a slick-tire-like grip coefficient
export const TRACK: Record<Section, SectionSpec> = {
  start: { radiusM: 100000, entryKph: 0, exitKph: 90, durationS: 3 },
  acceleration: { radiusM: 100000, entryKph: 90, exitKph: 280, durationS: 4 },
  braking: { radiusM: 100000, entryKph: 280, exitKph: 140, durationS: 2.2 },
  "turn-in": { radiusM: 55, entryKph: 140, exitKph: 100, durationS: 1.5 },
  apex: { radiusM: 38, entryKph: 100, exitKph: 95, durationS: 1.2 },
  exit: { radiusM: 75, entryKph: 95, exitKph: 190, durationS: 2 },
  "high-speed": { radiusM: 100000, entryKph: 190, exitKph: 310, durationS: 3.5 },
  finish: { radiusM: 100000, entryKph: 310, exitKph: 310, durationS: 1.5 },
};

export function sectionAt(t: number): Section {
  return SECTIONS[Math.max(0, Math.min(SECTIONS.length - 1, Math.round(t)))];
}
export function sectionProgress(t: number): number {
  return Math.max(0, Math.min(1, t - Math.floor(t)));
}
/** Speed (kph) at lap time t (0..7, one unit per section), smoothstep-interpolated within the section's entry/exit values. */
export function speedKphAt(t: number): number {
  const sec = sectionAt(t), spec = TRACK[sec], p = sectionProgress(t), ease = p * p * (3 - 2 * p);
  return spec.entryKph + (spec.exitKph - spec.entryKph) * ease;
}
/** Maximum cornering speed (kph) a given radius supports at the grip coefficient MU: v = sqrt(mu * g * r). */
export function maxCorneringSpeedKph(radiusM: number): number {
  return Math.sqrt(MU * G * radiusM) * 3.6;
}
/** Lateral g at lap time t: v^2 / (r * g), using the current section's radius. */
export function lateralGAt(t: number): number {
  const sec = sectionAt(t), spec = TRACK[sec], speedMs = speedKphAt(t) / 3.6;
  return (speedMs * speedMs) / (spec.radiusM * G);
}
/** Longitudinal g at lap time t: (exit - entry) velocity change over the section's duration, signed (positive = accelerating). */
export function longitudinalGAt(t: number): number {
  const sec = sectionAt(t), spec = TRACK[sec];
  const dvMs = (spec.exitKph - spec.entryKph) / 3.6;
  return dvMs / spec.durationS / G;
}
export function totalLapDurationS(): number {
  return SECTIONS.reduce((a, s) => a + TRACK[s].durationS, 0);
}
