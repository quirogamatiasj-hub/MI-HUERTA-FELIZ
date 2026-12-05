import { PICTURES } from "@/data/images";
import { MotionGroup, Reveal } from "@/motion";
import { Check, Plus } from "./Icons";

const BENEFITS = ["Aprende desde cero.", "Aprovecha espacios pequeños.", "Cultiva tus propios vegetales."];

export default function Education() {
  return (
    <section id="aprende" className="learn-section">
      <div className="garden-wrap learn-layout">
        <Reveal variant="clip">
          <img className="learn-img" src={PICTURES.plantar} alt="Una persona trasplanta una hortaliza joven a la tierra de su huerto" loading="lazy" decoding="async" />
        </Reveal>
        <MotionGroup stagger={90}>
          <div>
            <p className="section-label"><span className="label-line" />Tus primeros pasos</p>
            <h2 className="garden-h2">¿Te gustaría tener tu propia <em>huerta</em>?</h2>
          </div>
          <p className="learn-intro">No hace falta un jardín para empezar. Una maceta con drenaje, un poco de sustrato y un rincón con luz pueden ser el comienzo de tu huerta. Sirven macetas, recipientes reciclados y materiales sencillos.</p>
          <ul className="learn-benefits">
            {BENEFITS.map((item, index) => <li key={item} style={{ "--n": index } as React.CSSProperties}><Check />{item}</li>)}
          </ul>
          <details className="learn-steps">
            <summary>Cómo empezar, paso a paso <Plus /></summary>
            <ol>
              <li><strong>Elige tu rincón.</strong> Observa cuántas horas de luz recibe tu ventana, balcón o patio.</li>
              <li><strong>Prepara tus materiales.</strong> Reutiliza un recipiente limpio que haya contenido alimentos, añade drenaje y sustrato para huerto.</li>
              <li><strong>Siembra y observa.</strong> Sigue las indicaciones de la variedad, revisa la humedad antes de regar y anota los cambios.</li>
            </ol>
            <a href="#cultivos">Elegir mi primer cultivo</a>
          </details>
        </MotionGroup>
      </div>
    </section>
  );
}
