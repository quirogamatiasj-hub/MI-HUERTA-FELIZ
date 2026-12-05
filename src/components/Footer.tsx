import { AFFILIATE_NOTICE } from "@/config";
import { useGarden, useSiteLinks } from "@/data/GardenContext";
import type { LegalType } from "./Modals";
import { CommunityAction } from "./CommunityButton";
import { ArrowUpRight, Heart, Mail, Settings, SocialIcon, Sprout, WhatsApp } from "./Icons";
import { Logo } from "./ui";

const NAV = [
  { label: "Inicio", href: "#inicio" },
  { label: "Aprende", href: "#aprende" },
  { label: "Ejemplos de cultivo", href: "#cultivos" },
  { label: "Consejos", href: "#consejos" },
  { label: "La guía", href: "#guia" },
  { label: "Preguntas frecuentes", href: "#preguntas" },
];
const LEGAL: { key: LegalType; label: string }[] = [
  { key: "privacy", label: "Aviso de privacidad" },
  { key: "cookies", label: "Política de cookies" },
  { key: "terms", label: "Términos de uso" },
  { key: "affiliation", label: "Divulgación de afiliación" },
];

export default function Footer({ onOpenLegal, onOpenCommunity }: { onOpenLegal: (type: LegalType) => void; onOpenCommunity: () => void }) {
  const { site } = useGarden();
  const { hotmart, socials } = useSiteLinks();
  const year = new Date().getFullYear();
  return (
    <footer id="pie" className="on-dark relative overflow-hidden bg-forest-950 text-cream-100">
      <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-24 sm:px-8 sm:pt-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.75fr_0.95fr_1.1fr] lg:gap-10">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-xs text-[12.5px] leading-relaxed text-cream-100/55">Un espacio para aprender a cultivar en casa, con información sencilla y una guía digital recomendada para dar tus primeros pasos en la huerta orgánica.</p>
            <div className="mt-5 flex items-center gap-2">
              {socials.map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.name} de Mi Huertita Feliz`} className="grid h-9 w-9 place-items-center rounded-full border border-cream-50/15 text-cream-100/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-cream-50/35 hover:text-cream-50">
                  <SocialIcon network={social.network} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Navegación del pie de página">
            <h2 className="text-[10px] font-semibold tracking-[0.2em] text-sage-300/70 uppercase">Explora</h2>
            <ul className="mt-4 space-y-2.5">
              {NAV.map((item) => <li key={item.href}><a href={item.href} className="text-[12.5px] text-cream-100/65 transition-colors hover:text-cream-50">{item.label}</a></li>)}
            </ul>
          </nav>
          <div>
            <h2 className="text-[10px] font-semibold tracking-[0.2em] text-sage-300/70 uppercase">Información legal</h2>
            <ul className="mt-4 space-y-2.5">
              {LEGAL.map((item) => <li key={item.key}><button type="button" onClick={() => onOpenLegal(item.key)} className="text-left text-[12.5px] text-cream-100/65 transition-colors hover:text-cream-50">{item.label}</button></li>)}
              <li><a href={`mailto:${site.contactEmail}`} className="inline-flex items-center gap-1.5 text-[12.5px] text-cream-100/65 transition-colors hover:text-cream-50"><Mail className="h-3.5 w-3.5" />{site.contactEmail}</a></li>
            </ul>
          </div>
          <div>
            <h2 className="text-[10px] font-semibold tracking-[0.2em] text-sage-300/70 uppercase">La comunidad</h2>
            <p className="mt-4 text-[12.5px] leading-relaxed text-cream-100/55">Preguntas, avances y aprendizajes de huerta. Un espacio tranquilo para seguir aprendiendo juntos.</p>
            <CommunityAction onOpenCommunity={onOpenCommunity} className="garden-btn ghost-dark mt-4">
              <WhatsApp className="community-icon" /><span>Unirme a la comunidad</span>
            </CommunityAction>
            <a href={hotmart} target="_blank" rel="sponsored noopener noreferrer" className="group mt-3 flex items-center justify-between gap-2 rounded-xl border border-cream-50/10 bg-cream-50/[0.04] px-3.5 py-3 transition-colors hover:border-cream-50/25 hover:bg-cream-50/[0.07]">
              <span className="flex items-center gap-2 text-[11px] font-medium text-cream-100/80"><Sprout className="h-4 w-4 text-sage-300" />Ver la guía en Hotmart</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-cream-100/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
        <div className="mt-12 rounded-xl border border-cream-50/10 bg-cream-50/[0.03] px-4 py-3.5">
          <p className="flex items-start gap-2.5 text-[10.5px] leading-relaxed text-cream-100/45">
            <Heart aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-300/60" />
            <span><strong className="font-semibold text-cream-100/65">Divulgación de afiliación:</strong> {AFFILIATE_NOTICE} Mi Huertita Feliz no procesa pagos ni almacena datos bancarios; las compras se realizan exclusivamente en Hotmart.</span>
          </p>
        </div>
        <div className="mt-7 flex flex-col gap-4 border-t border-cream-50/10 pt-6 text-[10.5px] text-cream-100/40 md:flex-row md:items-center md:justify-between">
          <div>
            <p>© {year} Mi Huertita Feliz. Todos los derechos reservados.</p>
            <p className="mt-1 inline-flex items-center gap-1.5">Hecho con cariño para quienes quieren cultivar<Sprout aria-hidden="true" className="h-3.5 w-3.5 text-sage-300/60" /></p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href="#admin" className="garden-btn ghost-dark"><Settings /><span>Administrar</span></a>
            <a href="#inicio" className="inline-flex items-center gap-1.5 text-cream-100/50 transition-colors hover:text-cream-50">Volver arriba<ArrowUpRight className="h-3.5 w-3.5" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
