import type { LogEntry } from "@vantage/schemas";
export type Data = { log: LogEntry[] };
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export async function loadData(): Promise<Data> {
  const g = async <T,>(n: string) => (await fetch(`${base}/data/${n}.json`)).json() as Promise<T>;
  const log = await g<LogEntry[]>("log");
  return { log };
}
