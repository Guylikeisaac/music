import { NextResponse } from "next/server";

// Any full page load (refresh, typed URL, new tab) on an inner page restarts at the intro.
// In-app navigation is untouched: Next.js fetches those with an RSC request, not a document load.
export function middleware(req) {
  const isDocument = req.headers.get("sec-fetch-dest") === "document";
  const isRsc = req.headers.has("rsc") || req.headers.has("next-router-prefetch");
  if (isDocument && !isRsc && req.nextUrl.pathname !== "/") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next.js internals, the face models and any file with an extension.
  matcher: ["/((?!_next/|models/|.*\\..*).*)"],
};
