import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { useGarden } from "@/data/GardenContext";
import { PICTURES } from "@/data/images";
import { ArrowRight, BookOpen, Sprout } from "./Icons";

export default function Hero() {
  const { site } = useGarden();
  const section = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  // Paralaje suave de la fotografía: solo en pantallas anchas y sin «reducir movimiento».
  useEffect(() => {
    const hero = section.current;
    const media = layer.current;
    if (!hero || !media || !window.matchMedia) return;
    const desktop = window.matchMedia("(min-width: 701px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let active = false;

    const update = () => {
      frame = 0;
      const shift = Math.min(90, Math.max(0, window.scrollY) * 0.16);
      media.style.transform = shift > 0.5 ? `translate3d(0, ${shift.toFixed(1)}px, 0)` : "";
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const stop = () => {
      active = false;
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      hero.classList.remove("hero-parallax");
      media.style.top = media.style.height = media.style.transform = "";
    };
    const sync = () => {
      const enable = desktop.matches && !calm.matches;
      if (enable && !active) {
        active = true;
        hero.classList.add("hero-parallax");
        media.style.top = "-90px";
        media.style.height = "calc(100% + 90px)";
        window.addEventListener("scroll", onScroll, { passive: true });
        update();
      } else if (!enable && active) stop();
    };
    desktop.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    sync();
    return () => { desktop.removeEventListener("change", sync); calm.removeEventListener("change", sync); if (active) stop(); };
  }, []);

  const accent = site.title.endsWith("desde casa!") ? "desde casa!" : "";
  const lead = (accent ? site.title.slice(0, -accent.length) : site.title).trim();
  const words = lead ? lead.split(/\s+/) : [];

  return (
    <section ref={section} id="inicio" className="garden-hero" aria-labelledby="hero-title">
      <div ref={layer} className="hero-landscape">
        <picture>
          <source media="(max-width: 700px)" srcSet={PICTURES.heroMobile} />
          <img src={PICTURES.hero} alt="Huerta casera con lechugas, albahaca y tomates en macetas de terracota" fetchPriority="high" decoding="async" />
        </picture>
      </div>
      <div className="hero-wash" aria-hidden="true" />
      <div className="garden-wrap hero-inner">
        <div className="hero-copy">
          <p className="hero-signature"><Sprout />Mi Huertita Feliz</p>
          <h1 id="hero-title" aria-label={site.title}>
            {words.map((word, index) => (
              <Fragment key={index}>
                <span className="hero-word" aria-hidden="true">
                  <span style={{ "--w": index } as CSSProperties}>{word}</span>
                </span>{" "}
              </Fragment>
            ))}
            {accent ? (
              <span className="hero-word" aria-hidden="true">
                <span style={{ "--w": words.length } as CSSProperties}>
                  <em>{accent}</em>
                  <svg className="hero-underline" viewBox="0 0 300 10" preserveAspectRatio="none"><path pathLength={1} d="M4 6C52 2 104 2 156 4.5s96 4 140-1.5" /></svg>
                </span>
              </span>
            ) : null}
          </h1>
          <p className="hero-description">{site.subtitle}</p>
          <div className="hero-actions">
            <a className="garden-btn primary" href="#guia"><span>Quiero aprender a cultivar</span><ArrowRight /></a>
            <a className="hero-text-link" href="#cultivos"><BookOpen /> Ver cultivos</a>
          </div>
        </div>
      </div>
      <svg className="hero-wave" aria-hidden="true" viewBox="0 0 1440 24" preserveAspectRatio="none"><path d="M0 11C190 27 295 1 470 10S738 24 910 13s303-13 530 0v11H0Z" fill="currentColor" /></svg>
    </section>
  );
}
