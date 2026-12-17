const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true };

export const Play = () => <svg {...base}><path d="M7 4.5v15l13-7.5z" /></svg>;
export const Pause = () => <svg {...base}><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>;
export const Prev = () => <svg {...base}><path d="M6 5h2.5v14H6zM20 5v14L9.5 12z" /></svg>;
export const Next = () => <svg {...base}><path d="M15.5 5H18v14h-2.5zM4 5l10.5 7L4 19z" /></svg>;
export const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
