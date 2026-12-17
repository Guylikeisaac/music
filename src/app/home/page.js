"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import Face from "@/components/Face";
import Vinyl from "@/components/Vinyl";
import { Arrow } from "@/components/Icons";
import { MOODS, MOOD_KEYS, STYLES, applyMood } from "@/lib/moods";

const CYCLE = ["neutral", "happy", "sad", "angry"];
const STEPS = [
  ["Look at the camera", "A small face model runs in your browser and scores seven expressions several times a second. The video never leaves your laptop."],
  ["Hold the look", "A mood has to last about two seconds before the music changes, so a blink or a sneeze won't skip your song."],
  ["Hear it change", "Moodwave searches Apple Music for that mood in the style you picked and keeps playing songs, one after another."],
];

export default function Home() {
  const [i, setI] = useState(0);
  const mood = CYCLE[i % CYCLE.length];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => n + 1), 3200);
    return () => clearInterval(t);
  }, []);
  useEffect(() => applyMood(mood), [mood]);

  return (
    <>
      <Nav />
      <main>
        <section className="band">
          <div className="wrap hero">
            <div>
              <h1 className="mtitle">Your face picks the song.</h1>
              <p>
                Moodwave watches your expression through the camera and plays songs from Apple Music that match
                how you look. Smile and it picks up. Frown and it slows down.
              </p>
              <div className="acts">
                <Link href="/player" className="btn yellow">Start listening <Arrow /></Link>
                <Link href="/about" className="btn">How it works</Link>
              </div>
            </div>
            <div className="hero-disc">
              <Vinyl>
                <Face mood={mood} size="62%" stroke={3.5} />
              </Vinyl>
              <div className="now-tag" key={mood} style={{ animation: "tag-pop 0.35s var(--spring) both" }}>
                <Face mood={mood} size={44} />
                <div>
                  <b>{MOODS[mood].label}</b>
                  <span>{STYLES.bollywood.terms[mood].slice(0, 2).join(", ")}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap steps">
            {STEPS.map(([t, d], n) => (
              <div key={t} className={`mpanel ${n === 1 ? "tilt-r" : "tilt-l"}`}>
                <span className="tag">Step {n + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <h2 className="mtitle sec-title">Four moods, four sounds.</h2>
            <div className="moods">
              {MOOD_KEYS.map((k, n) => (
                <div key={k} className={`mood-card ${n % 2 ? "tilt-r" : "tilt-l"}`} style={{ background: MOODS[k].bg, color: MOODS[k].ink, rotate: n % 2 ? "0.6deg" : "-0.6deg" }}>
                  <Face mood={k} size={84} />
                  <div>
                    <h3>{MOODS[k].label}</h3>
                    <p>{MOODS[k].line} In Bollywood that means {STYLES.bollywood.terms[k].slice(0, 3).join(", ")}.</p>
                  </div>
                  <span className="jp" aria-hidden="true">{MOODS[k].jp}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap closer">
            <h2 className="mtitle">Turn on your camera and press play.</h2>
            <Link href="/player" className="btn yellow">Open the player <Arrow /></Link>
          </div>
        </section>

        <footer className="foot band">
          <div className="wrap">
            <span>Face detection with face-api.js, running on your device</span>
            <span>Songs are 30-second previews from Apple Music</span>
          </div>
        </footer>
      </main>
    </>
  );
}
