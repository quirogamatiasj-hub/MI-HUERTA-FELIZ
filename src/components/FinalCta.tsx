import { AFFILIATE_NOTICE, HOTMART_NOTE } from "@/config";
import { useSiteLinks } from "@/data/GardenContext";
import { PICTURES } from "@/data/images";
import { MotionGroup, Reveal } from "@/motion";
import CommunityButton from "./CommunityButton";
import { ArrowUpRight, Lock, Sprout } from "./Icons";

export default function FinalCta({ onOpenCommunity }: { onOpenCommunity: () => void }) {
  const { hotmart } = useSiteLinks();
  return (
    <section className="final-section on-dark" aria-labelledby="final-title">
      <div className="garden-wrap final-layout">
        <MotionGroup as="div" className="final-copy" stagger={100}>
          <p className="section-label"><span className="label-line" />Tu primer paso</p>
          <h2 id="final-title" className="garden-h2">Tu primera huerta puede <em>comenzar hoy</em></h2>
          <p className="garden-lead">Aprende, experimenta y disfruta el proceso de cultivar tus propios alimentos. Con una guía sencilla y un poco de constancia, puedes dar el primer paso desde casa.</p>
          <div className="final-actions">
            <a className="garden-btn light" href={hotmart} target="_blank" rel="sponsored noopener noreferrer"><span>Descubrir la guía</span><ArrowUpRight /></a>
            <CommunityButton onOpenCommunity={onOpenCommunity} className="ghost-dark" />
          </div>
          <div>
            <p className="final-notes"><Lock /><span>{HOTMART_NOTE} Serás dirigido a la página oficial del producto; esta página no procesa pagos ni almacena datos bancarios.</span></p>
            <p className="final-notes"><span>{AFFILIATE_NOTICE}</span></p>
          </div>
        </MotionGroup>
        <Reveal variant="clip" className="final-figure">
          <img src={PICTURES.cosecha} alt="Persona sosteniendo una cesta con vegetales recién cosechados en su huerta" loading="lazy" decoding="async" />
          <div className="final-caption">
            <Sprout />
            <div>
              <strong>Todo empieza con una semilla.</strong>
              <small>No necesitas un jardín perfecto, solo ganas de aprender.</small>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
