// Hand-drawn style line faces for each mood. Inherits colour from the text.
const MOUTH = {
  happy: "M30 62 Q50 82 70 62",
  neutral: "M33 66 L67 66",
  sad: "M32 72 Q50 56 68 72",
  angry: "M34 70 Q50 62 66 70",
};

export default function Face({ mood = "neutral", size = 48, stroke = 4 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" aria-hidden="true">
      <circle cx="50" cy="50" r="44" />
      {mood === "angry" ? (
        <>
          <path d="M28 34 L42 40" />
          <path d="M72 34 L58 40" />
          <circle cx="37" cy="46" r="3" fill="currentColor" />
          <circle cx="63" cy="46" r="3" fill="currentColor" />
        </>
      ) : mood === "happy" ? (
        <>
          <path d="M30 44 Q37 36 44 44" />
          <path d="M56 44 Q63 36 70 44" />
        </>
      ) : (
        <>
          <circle cx="37" cy="42" r="3.5" fill="currentColor" />
          <circle cx="63" cy="42" r="3.5" fill="currentColor" />
          {mood === "sad" && <path d="M28 32 L40 28 M72 32 L60 28" />}
        </>
      )}
      <path d={MOUTH[mood]} />
    </svg>
  );
}
