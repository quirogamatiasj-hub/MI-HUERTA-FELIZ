import { AFFILIATE_NOTICE, PRODUCT_NAME } from "@/config";
import { useGarden } from "@/data/GardenContext";
import { PICTURES } from "@/data/images";
import { MotionGroup, Reveal } from "@/motion";
import CommunityButton from "./CommunityButton";
import { ArrowUpRight, BookOpen, Lock, Sprout } from "./Icons";

export default function Guide({ onOpenCommunity }: { onOpenCommunity: () => void }) {
  const { site } = useGarden();
  return (
    <section id="guia" className="guide-section">
      <div className="garden-wrap guide-layout">
        <figure className="guide-figure">
          <Reveal variant="book" className="guide-book">
            <div className="book-text">
              <p><BookOpen /> Guía digital</p>
              <div>Mi Primera<br />Huerta <em>Orgánica</em></div>
              <span>Una lectura para comenzar</span>
            </div>
            <img src={PICTURES.hierbas} alt="Cesta de hierbas frescas en una portada ilustrativa" loading="lazy" decoding="async" />
          </Reveal>
          <figcaption>Portada ilustrativa, no oficial.</figcaption>
        </figure>
        <MotionGroup stagger={90}>
          <div>
            <p className="section-label"><span className="label-line" />La guía recomendada</p>
            <h2 className="garden-h2">Conoce una guía para comenzar tu <em>huerta orgánica</em></h2>
          </div>
          <div>
            <h3 className="guide-name"><BookOpen />{PRODUCT_NAME}</h3>
            <p className="guide-description">{site.guideDescription}</p>
            <details className="guide-details">
              <summary>¿Qué puedes aprender y para quién es?</summary>
              <p>La recomendamos como una introducción a la huerta orgánica para principiantes. Consulta el temario, el formato y las condiciones en la ficha oficial de Hotmart antes de decidir.</p>
            </details>
          </div>
          <div className="guide-actions">
            <a className="garden-btn primary" href={site.links.hotmart} target="_blank" rel="sponsored noopener noreferrer"><span>Ver la guía completa</span><ArrowUpRight /></a>
            <CommunityButton onOpenCommunity={onOpenCommunity} />
          </div>
          <div>
            <p className="guide-safe"><Lock />La compra se realiza en Hotmart. Aquí no se procesan pagos.</p>
            <p className="guide-disclosure"><Sprout />{AFFILIATE_NOTICE}</p>
          </div>
        </MotionGroup>
      </div>
    </section>
  );
}
