import Link from "next/link";
import Nav from "@/components/Nav";
import { Arrow } from "@/components/Icons";

export const metadata = { title: "How Moodwave works" };

const PARTS = [
  ["Face detector", "A tiny, fast model finds where your face is in each camera frame."],
  ["Face landmarks", "68 points on your eyes, brows, nose, mouth and jaw give the shape of your expression."],
  ["Expression model", "Scores seven expressions: happy, neutral, sad, angry, surprised, fearful and disgusted. The strongest one picks the mood."],
  ["Apple Music search", "Apple's public search finds songs for the mood in your chosen style. Each plays as a 30-second preview, then the next one starts."],
];

export default function About() {
  return (
    <>
      <Nav />
      <main>
        <section className="band">
          <div className="wrap doc">
            <h1 className="mtitle">From your face to a playlist.</h1>
            <div className="mpanel tilt-r lead">
              <span className="tag">Privacy</span>
              Everything that looks at you runs inside your browser. The only thing that leaves your laptop is a
              song search sent to Apple.
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap parts">
            {PARTS.map(([t, d], n) => (
              <div key={t} className={`mpanel ${n % 2 ? "tilt-r" : "tilt-l"}`}>
                <span className="tag">Part {n + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="band" id="use-cases">
          <div className="wrap uses">
            <h2 className="mtitle">Where it could go next.</h2>
            <div className="mpanel tilt-l">
              <span className="tag">Ideas</span>
              <dl>
                <dt>In the car</dt>
                <dd>Music follows the driver&apos;s mood, and a loud alarm could play if they look drowsy.</dd>
                <dt>At home</dt>
                <dd>Walk into a room and the speaker plays something that suits you.</dd>
                <dt>At your desk</dt>
                <dd>Calm music while you&apos;re focused, something lighter when you need a lift.</dd>
              </dl>
              <Link href="/player" className="btn yellow">Try it now <Arrow /></Link>
            </div>
          </div>
        </section>

        <footer className="foot band">
          <div className="wrap">
            <span>Moodwave</span>
            <span>Face detection with face-api.js · Songs from Apple Music</span>
          </div>
        </footer>
      </main>
    </>
  );
}
