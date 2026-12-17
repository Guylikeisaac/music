"use client";

// Lives in the root layout so it survives page changes:
// the intro closes it with a slash, the next page opens it.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { slash as slashSfx } from "@/lib/sfx";

export function closeCurtain() {
  window.dispatchEvent(new Event("mw:close"));
}

export default function LaunchOverlay() {
  const [phase, setPhase] = useState("idle"); // idle | closing | closed | opening
  const path = usePathname();
  const startPath = useRef(path);
  const activeRef = useRef(false);
  const [angle, setAngle] = useState(-14);

  useEffect(() => {
    const onClose = () => {
      startPath.current = window.location.pathname;
      activeRef.current = true;
      setAngle((Math.atan2(-0.24 * window.innerHeight, window.innerWidth) * 180) / Math.PI);
      setPhase("closing");
      document.documentElement.dataset.enter = "1";
      setTimeout(() => setPhase("closed"), 320);
    };
    window.addEventListener("mw:close", onClose);
    return () => window.removeEventListener("mw:close", onClose);
  }, []);

  // Once the new page is showing, split the curtain open (once per launch).
  useEffect(() => {
    if (!activeRef.current || path === startPath.current) return;
    activeRef.current = false;
    setTimeout(() => {
      slashSfx();
      setPhase("opening");
    }, 380);
    setTimeout(() => setPhase("idle"), 1300);
    setTimeout(() => delete document.documentElement.dataset.enter, 2600);
  }, [path]);

  if (phase === "idle") return null;
  return (
    <div className={`curtain ${phase}`} aria-hidden="true">
      <div className="half a" />
      <div className="half b" />
      <div className="seam" style={{ transform: `rotate(${angle}deg)` }} />
    </div>
  );
}
