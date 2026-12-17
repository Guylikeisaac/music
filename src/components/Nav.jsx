"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const path = usePathname();
  return (
    <header className="top band">
      <div className="wrap">
        <Link href="/home" className="mark">
          <span className="mark-disc" />
          moodwave
        </Link>
        <nav className="links">
          <Link href="/home" className={path === "/home" ? "on" : ""}>Home</Link>
          <Link href="/about" className={path === "/about" ? "on" : ""}>How it works</Link>
          {path !== "/player" && <Link href="/player" className="go">Open the player</Link>}
        </nav>
      </div>
    </header>
  );
}
