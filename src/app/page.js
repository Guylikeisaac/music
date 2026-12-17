"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Face from "@/components/Face";
import { closeCurtain } from "@/components/LaunchOverlay";
import { MOODS } from "@/lib/moods";
import { whoosh, boom } from "@/lib/sfx";

const PANELS = [
  { mood: "happy", from: "left", sfx: "バン" },
  { mood: "neutral", from: "right", sfx: "スッ" },
  { mood: "sad", from: "top", sfx: "シーン" },
  { mood: "angry", from: "bottom", sfx: "ゴゴゴ" },
];
const TITLE = "MOODWAVE".split("");
const LEADER = "Kunal Chaudhary";
const TEAM = ["Arjun Sangwan", "Preet Chaudhary", "Lakshay Prakash Vats"];
const INTRO_MS = 3100;

// Anime focus lines, redrawn every frame with fresh randomness so they flicker.
function useSpeedLines(canvasRef, cfg) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf, last = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 1000 / 24) return; // anime "on twos" feel
      last = now;
      const { color, count, inner } = cfg.current;
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2;
      const R = Math.hypot(w, h);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spread = 0.002 + Math.random() * 0.01;
        const r0 = R * (inner + Math.random() * 0.22) * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a - spread) * R, cy + Math.sin(a - spread) * R);
        ctx.lineTo(cx + Math.cos(a + spread) * R, cy + Math.sin(a + spread) * R);
        ctx.fill();
      }
      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [canvasRef, cfg]);
}

export default function Intro() {
  const router = useRouter();
  const canvasRef = useRef(null);
  const cfg = useRef({ color: "rgba(255,242,234,0.9)", count: 70, inner: 0.55 });
  const [phase, setPhase] = useState("intro"); // intro | idle | charge | impact | cut
  const [skipped, setSkipped] = useState(false);
  const timers = useRef([]);

  useSpeedLines(canvasRef, cfg);

  useEffect(() => {
    router.prefetch("/player");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setSkipped(true); setPhase("idle"); }
    const t = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    // After the panels clear, the stage turns red and the lines go ink-black.
    t(reduce ? 0 : 1650, () => (cfg.current = { color: "rgba(22,20,18,0.85)", count: 90, inner: 0.5 }));
    t(reduce ? 0 : INTRO_MS, () => setPhase((p) => (p === "intro" ? "idle" : p)));
    t(reduce ? 0 : INTRO_MS, () => (cfg.current = { color: "rgba(22,20,18,0.8)", count: 55, inner: 0.62 }));
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, [router]);

  function skip() {
    if (phase !== "intro") return;
    timers.current.forEach(clearTimeout);
    cfg.current = { color: "rgba(22,20,18,0.8)", count: 55, inner: 0.62 };
    setSkipped(true);
    setPhase("idle");
  }

  useEffect(() => {
    const onKey = (e) => { if (e.key !== "Tab") skip(); };
    window.addEventListener("keydown", onKey, { once: true });
    return () => window.removeEventListener("keydown", onKey);
  });

  function launch(e) {
    e.stopPropagation();
    if (phase === "charge" || phase === "impact" || phase === "cut") return;
    if (phase === "intro") skip();
    timers.current.forEach(clearTimeout);
    const t = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setPhase("charge");
    whoosh(0.65);
    // Lines rush inward and thicken as it charges.
    let k = 0;
    const ramp = setInterval(() => {
      k = Math.min(1, k + 0.08);
      cfg.current = { color: "rgba(22,20,18,0.92)", count: 55 + k * 140, inner: 0.62 - k * 0.42 };
    }, 50);
    timers.current.push(ramp);

    t(reduce ? 50 : 650, () => {
      clearInterval(ramp);
      boom();
      cfg.current = { color: "rgba(22,20,18,0.95)", count: 220, inner: 0.12 };
      setPhase("impact");
    });
    t(reduce ? 100 : 1050, () => {
      setPhase("cut");
      closeCurtain();
    });
    t(reduce ? 450 : 1450, () => router.push("/player"));
  }

  return (
    <main className={`intro ${phase} ${skipped ? "skipped" : ""}`} onClick={skip}>
      <canvas ref={canvasRef} className="lines" aria-hidden="true" />
      <div className="dots" aria-hidden="true" />

      {/* Opening: four manga panels slam in, then blow apart */}
      <div className="panels" aria-hidden="true">
        {PANELS.map((p, i) => (
          <div key={p.mood} className={`panel p${i} from-${p.from}`} style={{ background: MOODS[p.mood].bg, color: MOODS[p.mood].ink }}>
            <div className="panel-in">
              <Face mood={p.mood} size={120} stroke={5} />
              <b>{MOODS[p.mood].label}</b>
              <span className="sfx">{p.sfx}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="flash f1" aria-hidden="true" />

      {/* Main title card */}
      <div className="stage">
        <div className="disc" aria-hidden="true">
          <div className="disc-label"><Face mood="happy" size="70%" stroke={4} /></div>
        </div>
        <h1 className="title" aria-label="Moodwave">
          {TITLE.map((c, i) => (
            <span key={i} style={{ "--i": i }} aria-hidden="true">{c}</span>
          ))}
        </h1>
        <p className="tag">Your face picks the song.</p>
        <button className="launch" onClick={launch} aria-label="Launch Moodwave">
          <span className="charge" aria-hidden="true" />
          <span className="launch-text">{phase === "charge" ? "Charging…" : "Launch Moodwave"}</span>
        </button>
        <p className="hint">Sound on. Click anywhere to skip the intro.</p>

        {/* Credits: heading, then the leader, then each teammate in turn */}
        <section className="credits" aria-label="Credits">
          <p className="credits-head">Made by {LEADER} &amp; team</p>
          <p className="credit lead" style={{ "--n": 0 }}>
            <small>Leader</small>
            <b>{LEADER}</b>
          </p>
          <ol className="crew">
            {TEAM.map((name, i) => (
              <li key={name} className="credit" style={{ "--n": i + 1 }}>
                <span className="num">{i + 1}</span>
                {name}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Launch impact */}
      <div className="flash f2" aria-hidden="true" />
      <div className="impact-word" aria-hidden="true">ドン!</div>
    </main>
  );
}
