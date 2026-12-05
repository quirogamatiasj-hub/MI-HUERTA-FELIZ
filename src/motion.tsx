import { createElement, useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/**
 * Animaciones al desplazarse por la página.
 * - Nada queda oculto hasta que la persona empieza a desplazarse.
 * - Lo que ya está en pantalla se queda quieto: no hay parpadeos.
 * - El resto entra con un movimiento suave y escalonado al aparecer.
 * - Con la preferencia «reducir movimiento» no se activa ninguna animación.
 */
const SELECTOR = "[data-motion], [data-motion-group]";

let armed = false;
let observer: IntersectionObserver | null = null;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function enter(node: Element, reveal = false) {
  if (!observer) { node.classList.add("is-settled"); return; }
  const rect = node.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top <= 0) node.classList.add("is-settled");
  else if (rect.top < window.innerHeight * 0.8) node.classList.add(reveal ? "is-in" : "is-settled");
  else observer.observe(node);
}

function arm() {
  if (armed) return;
  armed = true;
  document.documentElement.classList.add("motion-armed");
  document.querySelectorAll(SELECTOR).forEach((node) => enter(node));
}

function start() {
  if (observer || typeof window === "undefined" || !("IntersectionObserver" in window) || prefersReducedMotion()) return;
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      observer?.unobserve(entry.target);
    }
  // El margen superior enorme hace que lo que queda por encima de la pantalla cuente como visto:
  // tras un salto de enlace o de la vista previa nunca quedan secciones ocultas.
  }, { rootMargin: "100000px 0px 0px 0px", threshold: 0.01 });
  window.addEventListener("scroll", arm, { passive: true, once: true });
}

function useMotionNode<T extends HTMLElement>(reveal = false) {
  const ref = useRef<T>(null);
  useEffect(() => {
    start();
    if (armed && ref.current) enter(ref.current, reveal);
    // Las clases viven en el propio nodo y no necesitan limpieza.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

type Tag = "div" | "li" | "ol" | "ul" | "section" | "article" | "figure";

/** Bloque que entra suavemente cuando aparece en pantalla. */
export function Reveal({ as = "div", variant, delay = 0, className, children }: {
  as?: Tag; variant?: "clip" | "book" | "fade"; delay?: number; className?: string; children?: ReactNode;
}) {
  const ref = useMotionNode<HTMLElement>();
  return createElement(as, { ref, "data-motion": variant ?? "", className, style: { "--motion-delay": `${delay}ms` } }, children);
}

/** Contenedor cuyo contenido interno entra escalonado. */
export function MotionGroup({ as = "div", variant, stagger = 85, revealOnMount = false, className, children, id, role, ariaLive, ariaLabelledby }: {
  as?: Tag; variant?: "clip"; stagger?: number; revealOnMount?: boolean; className?: string; children?: ReactNode;
  id?: string; role?: string; ariaLive?: "polite" | "off"; ariaLabelledby?: string;
}) {
  const ref = useMotionNode<HTMLElement>(revealOnMount);
  return createElement(as, {
    ref, "data-motion-group": variant ?? "", className, id, role, "aria-live": ariaLive, "aria-labelledby": ariaLabelledby,
    style: { "--motion-stagger": `${stagger}ms` },
  }, children);
}

/* ---------- Inclinación suave de las tarjetas con el puntero ---------- */
const TILT_MAX = 4.5;
let tiltFrame = 0;
let tiltCard: HTMLElement | null = null;
let tiltPointer: ReactPointerEvent<HTMLElement> | null = null;

function applyTilt() {
  tiltFrame = 0;
  const card = tiltCard;
  if (!card) return;
  const event = tiltPointer;
  if (!event) {
    card.classList.remove("is-tilting");
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
    return;
  }
  const rect = card.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  card.classList.add("is-tilting");
  card.style.setProperty("--rx", `${(-y * TILT_MAX).toFixed(2)}deg`);
  card.style.setProperty("--ry", `${(x * TILT_MAX).toFixed(2)}deg`);
}

/** Pasa el evento de movimiento, o `null` al salir de la tarjeta. */
export function tilt(card: HTMLElement, event: ReactPointerEvent<HTMLElement> | null) {
  if (event && event.pointerType !== "mouse") return;
  tiltCard = card; tiltPointer = event;
  if (!tiltFrame) tiltFrame = requestAnimationFrame(applyTilt);
}
