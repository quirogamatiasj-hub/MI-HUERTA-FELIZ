import { useEffect, useState } from "react";

const LIFT_AT = 950;    // La cortina empieza a subir y la portada comienza a moverse.
const DONE_AT = 1750;   // La animación termina y la portada queda libre.

/**
 * Animación de entrada: el brote del logotipo crece, aparece el nombre y una
 * cortina con borde ondulado se levanta para descubrir la portada.
 */
export default function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const lift = window.setTimeout(onReveal, LIFT_AT);
    const end = window.setTimeout(() => { setDone(true); onDone(); }, DONE_AT);
    return () => { clearTimeout(lift); clearTimeout(end); };
  }, [onReveal, onDone]);

  if (done) return null;
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-mark">
        <svg viewBox="0 0 48 52" fill="none">
          <path className="intro-stem" pathLength={1} d="M23 46c1-12 1-25 9-37" stroke="#365832" strokeWidth="2.8" strokeLinecap="round" />
          <path className="intro-leaf intro-leaf-a" d="M26 31C13 33 5 25 5 15c12 0 21 6 21 16Z" fill="#365832" />
          <path className="intro-leaf intro-leaf-b" d="M26 24C22 10 29 4 38 2c2 9-2 20-12 22Z" fill="#365832" />
          <path className="intro-leaf intro-leaf-c" d="M25 37c2-12 9-16 19-16-2 11-8 18-19 16Z" fill="#809565" />
        </svg>
        <p className="intro-word">Mi Huertita <em>Feliz</em></p>
        <span className="intro-line" />
      </div>
      <svg className="intro-wave" viewBox="0 0 1440 40" preserveAspectRatio="none">
        <path d="M0 0h1440v12c-120 18-240 22-360 16S780 4 620 6 340 30 200 32C120 33 60 28 0 20Z" fill="currentColor" />
      </svg>
    </div>
  );
}
