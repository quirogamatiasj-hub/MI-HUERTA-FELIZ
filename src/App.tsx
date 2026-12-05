import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { GardenProvider, useGarden, useSiteLinks } from "./data/GardenContext";
import AdminPanel from "./components/admin/AdminPanel";
import CropLibrary from "./components/CropLibrary";
import Education from "./components/Education";
import Faq from "./components/Faq";
import FinalCta from "./components/FinalCta";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import Footer from "./components/Footer";
import Guide from "./components/Guide";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Intro from "./components/Intro";
import { CommunityModal, LegalModal, type LegalType } from "./components/Modals";
import { CropRibbon, default as Tips } from "./components/Tips";
import VisitTracker from "./components/VisitTracker";

export default function App() {
  return <GardenProvider><Site /></GardenProvider>;
}

function adminRoute() {
  return /^#\/?admin(?:\/|$)/.test(location.hash) || (!location.hash && /^\/admin\/?$/.test(location.pathname));
}

/** La animación de entrada solo se muestra al abrir la página desde el inicio y sin «reducir movimiento». */
const PLAY_INTRO = (() => {
  try { return !location.hash && !window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
})();
let introSeen = false;

function Site() {
  const [legalModal, setLegalModal] = useState<LegalType | null>(null);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [admin, setAdmin] = useState(adminRoute);
  const [intro, setIntro] = useState(PLAY_INTRO && !introSeen);
  const { preview, previewing } = useGarden();
  const { whatsapp } = useSiteLinks();

  useEffect(() => { if (intro) introSeen = true; }, [intro]);
  useLayoutEffect(() => {
    if (!intro) return;
    const root = document.documentElement;
    root.classList.add("intro-playing");
    return () => root.classList.remove("intro-playing");
  }, [intro]);
  const revealHero = useCallback(() => document.documentElement.classList.remove("intro-playing"), []);
  const finishIntro = useCallback(() => setIntro(false), []);

  useEffect(() => {
    const change = () => { setAdmin(adminRoute()); setLegalModal(null); setCommunityOpen(false); };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);

  useEffect(() => {
    document.title = admin ? "Administración | Mi Huertita Feliz" : "Mi Huertita Feliz | Tu huerta orgánica en casa";
    document.querySelector('meta[name="robots"]')?.setAttribute("content", admin ? "noindex, nofollow" : "index, follow");
    if (admin) { preview(null); window.scrollTo({ top: 0, behavior: "instant" }); return; }
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    if (id === "inicio") { window.scrollTo({ top: 0, behavior: "instant" }); return; }
    if (/^\/?admin(\/|$)/.test(id)) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [admin, preview]);

  const openCommunity = () => {
    if (whatsapp) window.open(whatsapp, "_blank", "noopener,noreferrer");
    else setCommunityOpen(true);
  };

  if (admin) return <AdminPanel />;

  return (
    <div className="min-h-screen" style={{ overflowX: "clip", background: "var(--paper)" }}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-forest-900 focus:px-4 focus:py-2.5 focus:text-[12px] focus:font-semibold focus:tracking-wide focus:text-cream-50 focus:uppercase">Saltar al contenido</a>
      {intro && <Intro onReveal={revealHero} onDone={finishIntro} />}
      <VisitTracker active={!previewing} />
      {previewing && <div className="preview-strip" role="status"><strong>Vista previa del borrador</strong><span>Estos cambios no están publicados.</span><a href="#admin">Volver al editor</a><button type="button" onClick={() => preview(null)}>Ver sitio publicado</button></div>}
      <Header />
      <main id="contenido">
        <Hero />
        <CropLibrary />
        <Tips onOpenCommunity={openCommunity} />
        <CropRibbon />
        <Education />
        <Guide onOpenCommunity={openCommunity} />
        <Faq onOpenCommunity={openCommunity} />
        <FinalCta onOpenCommunity={openCommunity} />
      </main>
      <Footer onOpenLegal={setLegalModal} onOpenCommunity={openCommunity} />
      <FloatingWhatsApp />
      {legalModal ? <LegalModal type={legalModal} onClose={() => setLegalModal(null)} /> : null}
      {communityOpen ? <CommunityModal onClose={() => setCommunityOpen(false)} /> : null}
    </div>
  );
}
