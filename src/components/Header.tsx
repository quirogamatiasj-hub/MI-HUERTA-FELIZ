import { useEffect, useRef, useState } from "react";
import { useGarden } from "@/data/GardenContext";
import { Close, Menu, Sprout } from "./Icons";
import { Logo } from "./ui";

const navigation = [
  ["Inicio", "inicio"],
  ["Aprende", "aprende"],
  ["Cultivos", "cultivos"],
  ["Consejos", "consejos"],
  ["La guía", "guia"],
  ["Preguntas frecuentes", "preguntas"],
] as const;

export default function Header() {
  const { site } = useGarden();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("inicio");
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const items = navigation.filter(([, id]) => id !== "consejos" || site.tips.length > 0);

  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); } };
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("keydown", escape);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("keydown", escape); window.removeEventListener("scroll", onScroll); };
  }, [open]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: "-10% 0px -63% 0px" });
    navigation.forEach(([, id]) => { const node = document.getElementById(id); if (node) observer.observe(node); });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="garden-topline"><Sprout /><span>Pequeños espacios, grandes comienzos</span></div>
      <header className={scrolled ? "garden-header is-scrolled" : "garden-header"}>
        <div className="garden-wrap masthead">
          <Logo />
          <nav className="desktop-nav" aria-label="Navegación principal">
            {items.map(([label, id]) => <a key={id} className={active === id ? "active" : ""} aria-current={active === id ? "location" : undefined} href={`#${id}`}>{label}</a>)}
          </nav>
          <button ref={toggle} className="hamburger icon-button" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="nav-mobile" onClick={() => setOpen(!open)}>{open ? <Close /> : <Menu />}</button>
        </div>
        {open && (
          <nav id="nav-mobile" className="mobile-nav menu-panel" aria-label="Navegación móvil">
            {items.map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>)}
          </nav>
        )}
      </header>
    </>
  );
}
