"use client";

import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";
import Face from "@/components/Face";
import Vinyl from "@/components/Vinyl";
import { Play, Pause, Prev, Next, Arrow } from "@/components/Icons";
import { MOODS, MOOD_KEYS, MOOD_FOR_EXPRESSION, STYLES, searchSongs, applyMood } from "@/lib/moods";
import { thud } from "@/lib/sfx";

const DETECT_EVERY_MS = 150;
const HOLD_MS = 2000; // a new mood must hold this long before the music changes

function fmt(s) {
  if (!isFinite(s)) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

const setMoodColors = applyMood;

export default function Player() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const vizRef = useRef(null);
  const faceapiRef = useRef(null);
  const audioRef = useRef(null);
  const analyserRef = useRef(null);
  const loopRef = useRef(null);
  const rafRef = useRef(null);
  const moodRef = useRef(null);
  const candidateRef = useRef({ mood: null, since: 0 });
  const queuesRef = useRef({}); // mood -> { tracks, idx }
  const styleRef = useRef("bollywood");
  const lockedRef = useRef(false);
  const tokenRef = useRef(0);

  const [camOn, setCamOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [status, setStatus] = useState("");
  const [expressions, setExpressions] = useState(null);
  const [mood, setMood] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [hold, setHold] = useState(0);
  const [style, setStyle] = useState("bollywood");
  const [locked, setLocked] = useState(false);
  const [track, setTrack] = useState(null);
  const [upNext, setUpNext] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [loadingSongs, setLoadingSongs] = useState(false);
  const [time, setTime] = useState({ cur: 0, dur: 30 });
  const [burst, setBurst] = useState(null); // { mood, n } shows the mood-change stamp
  const mainRef = useRef(null);

  useEffect(() => {
    setMoodColors("neutral");
    return () => {
      stopCamera();
      audioRef.current?.pause();
      cancelAnimationFrame(rafRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- audio ----------
  function ensureAudio() {
    if (audioRef.current) return;
    const audio = new Audio();
    audio.crossOrigin = "anonymous"; // Apple previews allow CORS, so we can visualise them
    audio.addEventListener("ended", () => next());
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    audio.addEventListener("timeupdate", () => setTime({ cur: audio.currentTime, dur: audio.duration || 30 }));
    audioRef.current = audio;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      analyserRef.current = analyser;
      drawViz();
    } catch (e) {
      console.warn("Visualizer unavailable", e);
    }
  }

  function drawViz() {
    const canvas = vizRef.current;
    const analyser = analyserRef.current;
    if (canvas && analyser) {
      const ctx = canvas.getContext("2d");
      const w = (canvas.width = canvas.clientWidth * 2);
      const h = (canvas.height = canvas.clientHeight * 2);
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      const color = getComputedStyle(canvas).color || "#161412";
      const bars = 48;
      const gap = 4;
      const bw = (w - gap * (bars - 1)) / bars;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (let i = 0; i < bars; i++) {
        const v = data[Math.floor((i / bars) * data.length * 0.8)] / 255;
        const bh = Math.max(4, v * h);
        ctx.fillRect(i * (bw + gap), h - bh, bw, bh);
      }
    }
    rafRef.current = requestAnimationFrame(drawViz);
  }

  async function getQueue(m) {
    const key = `${styleRef.current}:${m}`;
    if (!queuesRef.current[key] || queuesRef.current[key].tracks.length === 0) {
      setLoadingSongs(true);
      try {
        const tracks = await searchSongs(styleRef.current, m);
        queuesRef.current[key] = { tracks, idx: 0 };
      } finally {
        setLoadingSongs(false);
      }
    }
    return queuesRef.current[key];
  }

  async function playMood(m) {
    if (moodRef.current === m) return;
    moodRef.current = m;
    setMood(m);
    setMoodColors(m);
    // Anime-style impact when the mood changes: stamp, focus lines, shake, thud.
    setBurst((b) => ({ mood: m, n: (b?.n || 0) + 1 }));
    thud(m === "angry" ? 70 : m === "happy" ? 120 : 90);
    const el = mainRef.current;
    if (el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.remove("shake");
      void el.offsetWidth;
      el.classList.add("shake");
    }
    await playFromQueue(m, 0);
  }

  async function playFromQueue(m, step) {
    const token = ++tokenRef.current;
    let q;
    try {
      q = await getQueue(m);
    } catch (e) {
      setStatus("Couldn't reach Apple Music. Check your internet connection.");
      return;
    }
    if (token !== tokenRef.current) return; // a newer request won
    if (!q.tracks.length) {
      setStatus("No songs found for this mood. Try another style.");
      return;
    }
    q.idx = (q.idx + step) % q.tracks.length;
    const t = q.tracks[q.idx];
    setTrack(t);
    setUpNext([1, 2, 3, 4, 5].map((n) => q.tracks[(q.idx + n) % q.tracks.length]).filter((x) => x.id !== t.id));
    const audio = audioRef.current;
    audio.src = t.preview;
    audio.play().catch((e) => setStatus("Press play to start the music (" + e.message + ")"));
  }

  function next() {
    if (moodRef.current) playFromQueue(moodRef.current, 1);
  }
  function prev() {
    if (moodRef.current) playFromQueue(moodRef.current, -1 + (queuesRef.current[`${styleRef.current}:${moodRef.current}`]?.tracks.length || 1));
  }
  function jumpTo(t) {
    const q = queuesRef.current[`${styleRef.current}:${moodRef.current}`];
    if (!q) return;
    const i = q.tracks.findIndex((x) => x.id === t.id);
    playFromQueue(moodRef.current, i - q.idx);
  }
  function togglePlay() {
    const a = audioRef.current;
    if (!a || !a.src) return;
    a.paused ? a.play() : a.pause();
  }

  function chooseStyle(s) {
    styleRef.current = s;
    setStyle(s);
    if (moodRef.current) {
      const m = moodRef.current;
      moodRef.current = null;
      playMood(m);
    }
  }

  function chooseMood(m) {
    ensureAudio();
    if (m === "auto") {
      lockedRef.current = false;
      setLocked(false);
      return;
    }
    lockedRef.current = true;
    setLocked(true);
    moodRef.current = null;
    playMood(m);
  }

  // ---------- camera + face ----------
  async function startCamera() {
    setStarting(true);
    ensureAudio();
    try {
      setStatus("Loading face models…");
      if (!faceapiRef.current) {
        const faceapi = await import("@vladmandic/face-api");
        await faceapi.tf.ready();
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri("/models"),
          faceapi.nets.faceExpressionNet.loadFromUri("/models"),
        ]);
        faceapiRef.current = faceapi;
      }
      setStatus("Starting camera…");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 960, height: 720, facingMode: "user" },
        audio: false,
      });
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      setCamOn(true);
      setStatus("Looking for your face…");
      detectLoop();
    } catch (e) {
      console.error(e);
      setStatus(
        e.name === "NotAllowedError"
          ? "Camera blocked. Allow it from the camera icon in the address bar, and under System Settings → Privacy & Security → Camera."
          : "Error: " + e.message
      );
    } finally {
      setStarting(false);
    }
  }

  function stopCamera() {
    clearTimeout(loopRef.current);
    const video = videoRef.current;
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }
    setCamOn(false);
    setExpressions(null);
    setCandidate(null);
    setHold(0);
  }

  function drawFace(ctx, box, landmarks, color) {
    const { x, y, width: w, height: h } = box;
    const len = Math.min(w, h) * 0.22;
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.shadowColor = color;
    ctx.shadowBlur = 0;
    const corners = [
      [x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * len);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * len, cy);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.7;
    for (const p of landmarks.positions) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  async function detectLoop() {
    const faceapi = faceapiRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video?.srcObject) return;

    let result = null;
    try {
      result = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.4 }))
        .withFaceLandmarks(true)
        .withFaceExpressions();
    } catch (e) {
      console.warn(e);
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (result) {
      const exp = result.expressions;
      setExpressions(exp);
      const [top] = Object.entries(exp).sort((a, b) => b[1] - a[1]);
      const m = MOOD_FOR_EXPRESSION[top[0]];
      const color = MOODS[m || moodRef.current || "neutral"].cam;
      drawFace(ctx, result.detection.box, result.landmarks, color);
      setStatus("");

      if (m && !lockedRef.current) {
        const now = Date.now();
        if (candidateRef.current.mood !== m) candidateRef.current = { mood: m, since: now };
        const held = now - candidateRef.current.since;
        setCandidate(m);
        setHold(m === moodRef.current ? 1 : Math.min(1, held / HOLD_MS));
        // First song starts right away; later changes need the mood to hold.
        if (!moodRef.current || held >= HOLD_MS) playMood(m);
      }
    } else {
      setExpressions(null);
      setStatus("No face found. Face the camera in good light.");
    }

    loopRef.current = setTimeout(detectLoop, DETECT_EVERY_MS);
  }


  // ---------- render ----------
  const expList = expressions
    ? Object.entries(expressions).sort((a, b) => b[1] - a[1])
    : ["happy", "neutral", "sad", "angry", "surprised", "fearful", "disgusted"].map((k) => [k, 0]);
  const shown = mood ? MOODS[mood] : null;
  const pending = candidate && candidate !== mood && !locked ? MOODS[candidate] : null;

  return (
    <>
      <Nav />
      <main className="player" ref={mainRef} onAnimationEnd={(e) => e.target === mainRef.current && mainRef.current.classList.remove("shake")}>
        <div className="col">
          <section className="mpanel tilt-l">
            <span className="tag">Camera</span>
            <div className="cam">
              <video ref={videoRef} muted playsInline />
              <canvas ref={canvasRef} />
              {camOn ? (
                <div className="cam-live">
                  <span><i className="rec" />{locked ? "You picked the mood" : "Reading your face"}</span>
                  <button onClick={stopCamera}>Turn off</button>
                </div>
              ) : (
                <div className="cam-off">
                  <div>
                    <Face mood="neutral" size={78} stroke={3} />
                    <h2 className="mtitle">Let your face pick the music.</h2>
                    <p>Moodwave reads your expression on this laptop. Nothing is recorded or uploaded.</p>
                    <button className="btn yellow" onClick={startCamera} disabled={starting}>
                      {starting ? "Starting…" : "Turn on camera"}
                    </button>
                    {status && <p className="err">{status}</p>}
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="mpanel tilt-r">
            <span className="tag mood">Your mood</span>
            <div className="readout">
              <div className="face"><Face mood={mood || "neutral"} size={54} /></div>
              <div>
                <h2>{shown ? shown.label : "No mood yet"}</h2>
                <small>
                  {camOn && status ? status : shown ? shown.line : "Turn on the camera, or pick a mood yourself."}
                </small>
              </div>
              {pending && (
                <div className="hold">
                  Switching to {pending.label}
                  <div className="hold-bar"><div style={{ width: `${hold * 100}%` }} /></div>
                </div>
              )}
            </div>
            <div className="scores">
              {expList.map(([k, v], i) => (
                <div key={k} className={`score ${expressions && i === 0 ? "top" : ""}`}>
                  <span>{k}</span>
                  <div className="bar"><div style={{ width: `${v * 100}%` }} /></div>
                  <em>{Math.round(v * 100)}%</em>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col">
          <section className="mpanel">
            <span className="tag">Now playing</span>
            {track && <span className="tag right mood">{STYLES[style].label}</span>}
            <div className="deck">
              <Vinyl art={track?.art} spinning={playing}>
                <Face mood={mood || "neutral"} size="60%" stroke={3.5} />
              </Vinyl>
              <div className="track">
                {track ? (
                  <>
                    <h2>{track.title}</h2>
                    <div className="by">{track.artist}</div>
                    <a className="full" href={track.link} target="_blank" rel="noreferrer">Full song on Apple Music <Arrow /></a>
                  </>
                ) : (
                  <>
                    <h2>{loadingSongs ? "Finding songs…" : "Waiting for a mood."}</h2>
                    <div className="by">Songs start as soon as Moodwave knows how you feel.</div>
                  </>
                )}
              </div>
            </div>
            <div className="prog"><div style={{ width: `${(time.cur / time.dur) * 100 || 0}%` }} /></div>
            <div className="times"><span>{fmt(time.cur)}</span><span>{loadingSongs ? "Searching Apple Music…" : `${fmt(time.dur)} preview`}</span></div>
            <div className="ctrls">
              <button className="ctrl" onClick={prev} aria-label="Previous song"><Prev /></button>
              <button className="ctrl main" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause /> : <Play />}</button>
              <button className="ctrl" onClick={next} aria-label="Next song"><Next /></button>
            </div>
            <canvas ref={vizRef} className="viz" />
          </section>

          <section className="mpanel tilt-l">
            <span className="tag">Settings</span>
            <div className="opt">
              <span>Mood</span>
              <div className="seg">
                <button className={!locked ? "on" : ""} onClick={() => chooseMood("auto")}>From my face</button>
                {MOOD_KEYS.map((k) => (
                  <button key={k} className={locked && mood === k ? "on" : ""} onClick={() => chooseMood(k)}>
                    <Face mood={k} size={22} stroke={7} /> {MOODS[k].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="opt">
              <span>Style</span>
              <div className="seg">
                {Object.entries(STYLES).map(([k, s]) => (
                  <button key={k} className={style === k ? "on" : ""} onClick={() => chooseStyle(k)}>{s.label}</button>
                ))}
              </div>
            </div>
          </section>

          <section className="mpanel list">
            <span className="tag">Up next</span>
            {shown && <span className="tag right mood">{shown.label}</span>}
            {upNext.length ? (
              <ol>
                {upNext.map((t, n) => (
                  <li key={t.id}>
                    <button onClick={() => jumpTo(t)}>
                      <span className="n">{n + 2}</span>
                      <img src={t.art} alt="" />
                      <div><b>{t.title}</b><small>{t.artist}</small></div>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="small" style={{ marginTop: 0 }}>The next songs for your mood will be listed here.</p>
            )}
            <p className="small">
              Apple&apos;s free search only gives 30-second previews. When one ends, the next song for your mood plays.
            </p>
          </section>
        </div>
      </main>

      {burst && (
        <div key={burst.n} className="burst" aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && setBurst(null)}>
          <div className="stamp">
            <b className="mtitle">{MOODS[burst.mood].label}</b>
            <span>{MOODS[burst.mood].jp}</span>
          </div>
        </div>
      )}
    </>
  );
}
