"use client";
import { useEffect, useRef } from "react";
import { lateralGAt, longitudinalGAt, maxCorneringSpeedKph, sectionAt, speedKphAt, TRACK } from "@vantage/domain";
import type { Data } from "../data";
import { SECTIONS, set, state, useStore } from "../store";

const LABELS: Record<string, string> = { start: "Start", acceleration: "Acceleration", braking: "Braking", "turn-in": "Turn-in", apex: "Apex", exit: "Exit", "high-speed": "High-speed", finish: "Finish" };
const go = (t: number) => set({ t, playing: false });

function Telemetry() {
  const s = useStore(), speed = speedKphAt(s.t), lat = lateralGAt(s.t), lon = longitudinalGAt(s.t), spec = TRACK[sectionAt(s.t)];
  return (
    <section aria-labelledby="h-telemetry"><h2 id="h-telemetry">Telemetry</h2>
      <dl className="obs">
        <div><dt>Speed</dt><dd data-testid="speed">{Math.round(speed)} kph</dd></div>
        <div><dt>Lateral g</dt><dd data-testid="lateral-g">{lat.toFixed(2)} g</dd></div>
        <div><dt>Longitudinal g</dt><dd data-testid="longitudinal-g">{lon.toFixed(2)} g</dd></div>
        <div><dt>Corner radius</dt><dd data-testid="radius">{spec.radiusM >= 1000 ? "straight" : `${spec.radiusM} m`}</dd></div>
        <div><dt>Max corner speed</dt><dd data-testid="max-corner-speed">{spec.radiusM >= 1000 ? "n/a" : `${Math.round(maxCorneringSpeedKph(spec.radiusM))} kph`}</dd></div>
      </dl>
    </section>
  );
}

function Logbook({ data }: { data: Data }) {
  const s = useStore(), section = SECTIONS[Math.round(s.t)];
  const rows = data.log.filter((l) => l.section === section), sel = data.log.find((l) => l.id === s.selLog);
  return (
    <section aria-labelledby="h-log"><h2 id="h-log">Strategy Log</h2>
      <ul>{rows.map((l) => <li key={l.id}><button className={`row ${l.id === s.selLog ? "on" : ""}`} onClick={() => set({ selLog: l.id })} data-testid={`log-${l.id}`}>{l.text}</button></li>)}</ul>
      {sel && <aside className="note" data-testid="log-detail"><p>{sel.text}</p></aside>}
    </section>
  );
}

export default function Panels({ data }: { data: Data }) {
  const s = useStore(), section = SECTIONS[Math.round(s.t)];
  const lock = useRef(0);
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if ((e.target as Element).closest(".panel,.rail,.intro")) return;
      const n = performance.now();
      if (n - lock.current < 700 || Math.abs(e.deltaY) < 20 || !state.introDone) return;
      lock.current = n;
      const i = Math.round(state.t) + (e.deltaY > 0 ? 1 : -1);
      if (SECTIONS[i]) go(i);
    };
    addEventListener("wheel", onWheel, { passive: true });
    return () => removeEventListener("wheel", onWheel);
  }, []);
  return (
    <div className="hud" data-testid="hud">
      <header className="top"><span className="brand">VANTAGE</span><span className="gauge" data-testid="gauge">{LABELS[section]}</span>
        <button className="btn ghost" aria-pressed={s.pauseMotion} onClick={() => set({ pauseMotion: !s.pauseMotion })} data-testid="pause-motion">{s.pauseMotion ? "Resume motion" : "Pause motion"}</button></header>
      <nav className="rail" aria-label="Lap sections">{SECTIONS.map((sec, i) => <button key={sec} className={sec === section ? "on" : ""} aria-current={sec === section ? "page" : undefined} onClick={() => go(i)} data-testid={`nav-${sec}`}><b>{LABELS[sec]}</b></button>)}</nav>
      <main className="panel" key={section} tabIndex={-1}>
        <Telemetry />
        <Logbook data={data} />
      </main>
    </div>
  );
}
