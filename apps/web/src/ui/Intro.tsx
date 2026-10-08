"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { live, set, state, useStore } from "../store";

// Steps follow the blueprint's opening cinematic: 0 ignition/dashboard lights, 1 cockpit RPM rise, 2 launch through
// the tunnel, 3 speed climbs through the windshield, 4 braking-zone time-slow (tire/brake/aero vectors), 5 camera
// rises overhead, 6 the circuit line straightens into the telemetry curve, 7 interface.
export default function Intro({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const [caption, setCaption] = useState("");
  const root = useRef<HTMLDivElement>(null), tl = useRef<gsap.core.Timeline | null>(null);

  const finish = (instant: boolean) => {
    tl.current?.kill(); document.documentElement.style.setProperty("--mask", "200%"); live.launch = 1;
    set({ introDone: true, introStep: 99, t: 0 });
    if (instant && root.current) root.current.style.display = "none";
    onDone();
  };

  useEffect(() => {
    if (s.reduced) return;
    gsap.ticker.lagSmoothing(0);
    const t = gsap.timeline({ defaults: { ease: "power1.inOut" }, onComplete: () => finish(false) });
    tl.current = t;
    const launch = { v: 0 };
    t.call(() => { set({ introStep: 0 }); setCaption("Ignition. Dashboard lights sweep green."); }, [], 0)
      .call(() => { set({ introStep: 1 }); setCaption("Cockpit RPM climbs toward the limiter."); }, [], 1.8)
      .call(() => { set({ introStep: 2 }); setCaption("Launch. The tunnel blurs past."); }, [], 3.4)
      .to(launch, { v: 0.5, duration: 2.2, onUpdate: () => { live.launch = launch.v; } }, 3.4)
      .call(() => { set({ introStep: 3 }); setCaption("Speed climbs through the windshield."); }, [], 5.6)
      .call(() => { set({ introStep: 4 }); setCaption("Braking zone. Time slows: tires, brakes, aero vectors."); }, [], 7.4)
      .to(launch, { v: 0.72, duration: 2, onUpdate: () => { live.launch = launch.v; } }, 7.4)
      .call(() => { set({ introStep: 5 }); setCaption("The camera rises above the circuit."); }, [], 9.6)
      .to(launch, { v: 0.9, duration: 2, onUpdate: () => { live.launch = launch.v; } }, 9.6)
      .call(() => { set({ introStep: 6 }); setCaption("The circuit line straightens into the telemetry curve."); }, [], 11.8)
      .call(() => { set({ introStep: 7, t: 0 }); setCaption(""); }, [], 13.4)
      .to({ v: 0 }, { v: 160, duration: 1.8, ease: "power2.inOut", onUpdate: function () { document.documentElement.style.setProperty("--mask", `${this.targets()[0].v}%`); } }, 13.4);
    return () => { t.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.reduced]);

  if (s.introDone && !s.reduced) return null;
  if (s.reduced) {
    const frames = [["Ignition", "Dashboard lights sweep and the RPM climbs toward the limiter."], ["Launch", "The car launches through the tunnel, speed climbing through the windshield."], ["Telemetry", "A braking zone slows time; the camera rises and the circuit line becomes the telemetry curve."]];
    return (
      <div className="intro intro-static" ref={root} role="dialog" aria-label="Opening story" data-testid="intro">
        <ol>{frames.map(([d, c], i) => <li key={i}><b>{d}</b> {c}</li>)}</ol>
        <button className="btn primary" onClick={() => finish(true)} data-testid="skip-intro">Enter the lap</button>
      </div>
    );
  }
  return (
    <div className="intro" ref={root} data-testid="intro" data-step={s.introStep}>
      <div className="intro-dark" style={{ opacity: s.introStep === 0 ? 1 : 0 }} />
      <p className="caption" role="status">{caption}</p>
      <button className="btn skip" onClick={() => { const t = tl.current; if (t && t.time() < 13.4) { live.launch = 0.9; set({ t: 0 }); t.seek(13.4); } else finish(false); }} data-testid="skip-intro" autoFocus>Skip intro</button>
    </div>
  );
}
