import { useSiteLinks } from "@/data/GardenContext";
import { WhatsApp } from "./Icons";

export default function FloatingWhatsApp() {
  const { whatsapp: link } = useSiteLinks();
  const className = "whatsapp-float group relative flex items-center gap-2.5 rounded-full bg-[#1f7a4d] p-3 text-white shadow-[0_16px_36px_-12px_rgba(18,33,26,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#186a42] focus-visible:outline-offset-4 sm:p-3.5 sm:pr-4";
  const content = (
    <>
      <WhatsApp className="h-6 w-6 shrink-0" />
      <span className="hidden text-[10.5px] font-semibold tracking-[0.09em] whitespace-nowrap uppercase sm:inline">Comunidad</span>
    </>
  );
  return (
    <div className="fixed right-3.5 bottom-3.5 z-50 sm:right-6 sm:bottom-6">
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer" aria-label="Abrir el grupo de WhatsApp de la comunidad Mi Huertita Feliz" className={className}>{content}</a>
      ) : (
        <button type="button" aria-label="Abrir la comunidad de WhatsApp de Mi Huertita Feliz" aria-haspopup="dialog" className={className}>{content}</button>
      )}
    </div>
  );
}
