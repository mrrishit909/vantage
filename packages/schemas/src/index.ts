// VANTAGE: shared types + runtime validators.
export const SECTIONS = ["start", "acceleration", "braking", "turn-in", "apex", "exit", "high-speed", "finish"] as const;
export type Section = (typeof SECTIONS)[number];
export type LogEntry = { id: string; section: Section; text: string };

export function validateLogEntry(r: unknown): r is LogEntry {
  const o = r as LogEntry;
  return !!o && typeof o.id === "string" && SECTIONS.includes(o.section) && typeof o.text === "string";
}
