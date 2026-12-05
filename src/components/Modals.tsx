import type { ReactNode } from "react";
import { useGarden, useSiteLinks } from "@/data/GardenContext";
import type { LegalKey } from "@/data/types";
import Dialog from "./Dialog";
import { Check, Mail, SocialIcon, Sprout, WhatsApp } from "./Icons";

export type LegalType = LegalKey;

function ModalShell({ eyebrow, title, onClose, children, footer }: {
  eyebrow: string; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode;
}) {
  return <Dialog title={title} eyebrow={eyebrow} onClose={onClose}>
    {children}
    {footer && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-forest-900/10 pt-4">{footer}</div>}
  </Dialog>;
}

/** Texto legal editado desde el panel; {email} se sustituye por el correo de contacto. */
export function LegalModal({ type, onClose }: { type: LegalType; onClose: () => void }) {
  const { site } = useGarden();
  const doc = site.legal?.[type];
  if (!doc) return null;
  const fill = (text: string) => text.replace(/\{email\}/g, site.contactEmail);
  return (
    <ModalShell
      eyebrow="Información legal"
      title={fill(doc.title)}
      onClose={onClose}
      footer={
        <>
          <p className="text-[10px] text-forest-800/50">Mi Huertita Feliz</p>
          <button type="button" onClick={onClose} className="rounded-full bg-forest-900 px-4 py-2 text-[10px] font-semibold tracking-[0.1em] text-cream-50 uppercase transition-colors hover:bg-forest-800">Entendido</button>
        </>
      }
    >
      <p className="text-[13.5px] leading-relaxed text-forest-800/75">{fill(doc.intro)}</p>
      <div className="mt-6 space-y-5">
        {doc.sections.map((section, index) => (
          <section key={index}>
            <h3 className="font-display text-[16px] font-semibold text-forest-950">{fill(section.heading)}</h3>
            {section.body.split("\n").map((paragraph, i) => paragraph.trim() ? <p key={i} className="mt-1.5 text-[12.5px] leading-relaxed text-forest-800/65">{fill(paragraph)}</p> : null)}
          </section>
        ))}
      </div>
      <p className="mt-6 flex items-start gap-2 rounded-xl bg-sage-100/70 p-3 text-[11px] leading-relaxed text-forest-800/60">
        <Sprout aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss-600" />
        Mi Huertita Feliz es una página informativa. Las compras se realizan exclusivamente en Hotmart y esta página no procesa pagos ni almacena datos bancarios.
      </p>
    </ModalShell>
  );
}

export function CommunityModal({ onClose }: { onClose: () => void }) {
  const { site } = useGarden();
  const { hotmart, whatsapp, socials } = useSiteLinks();
  return (
    <ModalShell
      eyebrow="Comunidad Mi Huertita Feliz"
      title="Cultivemos juntos"
      onClose={onClose}
      footer={<p className="flex items-center gap-2 text-[10px] text-forest-800/50"><Check aria-hidden="true" className="h-3.5 w-3.5 text-moss-600" />Un espacio para aprender sin presión y compartir avances.</p>}
    >
      <div className="flex items-start gap-3.5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#1f7a4d]/10 text-[#1f7a4d]"><WhatsApp className="h-6 w-6" /></span>
        <div>
          <p className="text-[13.5px] leading-relaxed text-forest-800/75">En nuestra comunidad compartimos dudas, avances y aprendizajes sobre la huerta en casa. Si estás comenzando, aquí encontrarás un espacio tranquilo para seguir aprendiendo.</p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-forest-800/55">Consulta dudas sencillas y comparte lo que vayas descubriendo. Recuerda que cada huerta es diferente y los resultados dependen de tu clima y tus cuidados.</p>
        </div>
      </div>
      {whatsapp ? (
        <div className="mt-6">
          <a className="garden-btn primary w-full" href={whatsapp} target="_blank" rel="noopener noreferrer"><WhatsApp className="community-icon" /><span>Unirme al grupo de WhatsApp</span></a>
          <p className="mt-2 text-center text-[10px] text-forest-800/45">Se abrirá una invitación de WhatsApp en una nueva pestaña.</p>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-forest-900/10 bg-cream-100/70 p-4">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-moss-600 uppercase">El grupo se está preparando</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-forest-800/65">Mientras habilitamos el enlace de invitación, puedes seguirnos en redes y escribirnos por correo. Compartimos contenidos pensados para quienes empiezan.</p>
        </div>
      )}
      <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
        {socials.map((social) => (
          <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2.5 rounded-xl border border-forest-900/10 bg-cream-50 px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-moss-600/30 hover:bg-white">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-sage-100 text-forest-900"><SocialIcon network={social.network} className="h-3.5 w-3.5" /></span>
            <span className="text-[11.5px] font-medium text-forest-900">{social.name}</span>
          </a>
        ))}
      </div>
      <div className="mt-5 flex flex-col gap-2 border-t border-forest-900/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <a href={`mailto:${site.contactEmail}`} className="inline-flex items-center gap-2 text-[11.5px] text-forest-800/65 transition-colors hover:text-forest-900"><Mail className="h-3.5 w-3.5" />{site.contactEmail}</a>
        <a href={hotmart} target="_blank" rel="sponsored noopener noreferrer" className="text-[11px] font-semibold tracking-[0.06em] text-moss-600 uppercase transition-colors hover:text-forest-900">Conocer la guía recomendada →</a>
      </div>
    </ModalShell>
  );
}
