// A record drawn in CSS. `art` goes on the centre label; `children` replaces it (e.g. a face).
export default function Vinyl({ art, spinning, children, className = "" }) {
  return (
    <div className={`vinyl ${spinning ? "spin" : ""} ${className}`}>
      <div className="vinyl-shine" />
      <div className="vinyl-label">
        {art ? <img src={art} alt="" /> : children}
      </div>
      <div className="vinyl-hole" />
    </div>
  );
}
