import { useState } from "react";
import { useGarden } from "@/data/GardenContext";
import { MotionGroup, Reveal } from "@/motion";
import { CommunityAction } from "./CommunityButton";
import { Mail, Plus, WhatsApp } from "./Icons";
import { SprigDecor } from "./ui";

const FAQS = [
  { question: "¿Necesito experiencia para comenzar?", answer: "No. La guía y el contenido de esta página están pensados para personas que empiezan desde cero. Se parte de lo básico: elegir el espacio, preparar los materiales y aprender los cuidados esenciales. Tu avance dependerá de tu práctica y de las condiciones de tu casa." },
  { question: "¿Puedo cultivar en espacios pequeños?", answer: "Sí. Muchas hierbas y vegetales pueden crecer en macetas o recipientes con buen drenaje. Un balcón, una ventana con luz o un patio pequeño pueden ser un buen punto de partida. Antes de sembrar, revisa el espacio y la luz que necesita cada cultivo." },
  { question: "¿Necesito un jardín?", answer: "No es indispensable. Puedes empezar con macetas, jardineras o recipientes reciclados. Lo importante es contar con un lugar con luz natural y acceso al agua, y elegir cultivos adecuados para el tamaño de tu recipiente." },
  { question: "¿Cómo puedo conocer el contenido de la guía?", answer: "En la página oficial del producto en Hotmart encontrarás la descripción, el contenido y las condiciones definitivas. Esta página ofrece una presentación general y te dirige allí para que revises la información completa antes de decidir." },
  { question: "¿Dónde puedo comprarla?", answer: "La compra se realiza exclusivamente en Hotmart. Al presionar «Ver la guía completa» o «Descubrir la guía» serás dirigido a la página oficial del producto mediante nuestro enlace de afiliado. Esta página no vende la guía ni procesa pagos." },
  { question: "¿Esta página guarda mis datos bancarios?", answer: "No. No solicitamos ni almacenamos información bancaria en este sitio. Cualquier pago se completa directamente en la plataforma de Hotmart, que aplica sus propias políticas de compra, seguridad y privacidad." },
];

export default function Faq({ onOpenCommunity }: { onOpenCommunity: () => void }) {
  const { site } = useGarden();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <section id="preguntas" className="faq-section" aria-labelledby="faq-title">
      <div className="garden-wrap faq-layout">
        <MotionGroup as="div" className="faq-aside" stagger={90}>
          <div>
            <p className="section-label"><span className="label-line" />Preguntas frecuentes</p>
            <h2 id="faq-title" className="garden-h2">Resolvamos tus dudas <em>antes de empezar</em></h2>
          </div>
          <p className="garden-lead">Respuestas claras y sin promesas exageradas. Si algo no está aquí, puedes escribirnos a la comunidad.</p>
          <div className="community-card on-dark">
            <SprigDecor className="card-sprig" />
            <span className="community-seal"><WhatsApp /></span>
            <h3>¿Tienes otra duda?</h3>
            <p>Comparte tus preguntas y aprende junto a otras personas que también están comenzando su huerta.</p>
            <CommunityAction onOpenCommunity={onOpenCommunity} className="garden-btn light"><WhatsApp className="community-icon" /><span>Hablar con la comunidad</span></CommunityAction>
            <a href={`mailto:${site.contactEmail}`}><Mail />{site.contactEmail}</a>
          </div>
        </MotionGroup>
        <div>
          <div className="faq-list">
            {FAQS.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <Reveal as="div" className="faq-item" key={faq.question} delay={index < 2 ? index * 70 : 0}>
                  <button type="button" id={`faq-boton-${index}`} aria-expanded={isOpen} aria-controls={`faq-panel-${index}`} onClick={() => setOpenIndex(isOpen ? null : index)} className="faq-question">
                    <span><span className="faq-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{faq.question}</span>
                    <span className="faq-toggle" aria-hidden="true"><Plus /></span>
                  </button>
                  <div id={`faq-panel-${index}`} role="region" aria-labelledby={`faq-boton-${index}`} aria-hidden={!isOpen} className={`faq-answer ${isOpen ? "is-open" : ""}`}>
                    <div><p>{faq.answer}</p></div>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal><p className="faq-note">Las respuestas son informativas y no garantizan resultados. Cada huerta depende de su clima, la luz, el riego y los cuidados que reciba.</p></Reveal>
        </div>
      </div>
    </section>
  );
}
