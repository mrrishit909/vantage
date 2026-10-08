// Synthetic VANTAGE lap log. Deterministic. Not a real car's data.
import { mkdirSync, writeFileSync } from "node:fs";
import type { LogEntry } from "../../packages/schemas/src/index.ts";

const log: LogEntry[] = [
  { id: "log-1", section: "start", text: "Lights out. Launch control engaged." },
  { id: "log-2", section: "acceleration", text: "Full throttle down the straight, DRS open." },
  { id: "log-3", section: "braking", text: "Braking zone: 280 to 140 kph in under 150 m." },
  { id: "log-4", section: "turn-in", text: "Turn-in on a 55 m radius; grip limit approaching." },
  { id: "log-5", section: "apex", text: "Apex at 38 m radius, the tightest point on the lap." },
  { id: "log-6", section: "exit", text: "Exit on power, radius opening to 75 m." },
  { id: "log-7", section: "high-speed", text: "High-speed sector, approaching top speed." },
  { id: "log-8", section: "finish", text: "Across the line at 310 kph." },
];
mkdirSync(new URL("../generated", import.meta.url), { recursive: true });
const out = (n: string, v: unknown) => writeFileSync(new URL(`../generated/${n}.json`, import.meta.url), JSON.stringify(v));
out("log", log);
console.log(`VANTAGE seeded: ${log.length} log entries`);
