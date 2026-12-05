import { useState } from "react";
import type { LegalDoc, LegalKey } from "@/data/types";
import { LEGAL_KEYS } from "../../../shared/validate.mjs";
import { Plus, Shield, Trash } from "../Icons";
import Field from "./Field";

const DOCS: Record<LegalKey, { name: string; hint: string }> = {
  privacy: { name: "Privacidad", hint: "Explica qué información se trata y para qué. Incluye el conteo anónimo de visitas." },
  cookies: { name: "Cookies", hint: "La página no usa cookies para los visitantes; solo la sesión del panel." },
  terms: { name: "Términos", hint: "Condiciones de uso de la página y del contenido educativo." },
  affiliation: { name: "Afiliación", hint: "Conviene conservar la divulgación de afiliación: los programas de afiliados suelen exigirla." },
};

export default function LegalTab({ legal, onChange }: { legal: Record<LegalKey, LegalDoc>; onChange: (legal: Record<LegalKey, LegalDoc>) => void }) {
  const [key, setKey] = useState<LegalKey>("privacy");
  const doc = legal[key];
  const patch = (values: Partial<LegalDoc>) => onChange({ ...legal, [key]: { ...doc, ...values } });
  const setSection = (index: number, values: Partial<LegalDoc["sections"][number]>) => patch({ sections: doc.sections.map((section, i) => (i === index ? { ...section, ...values } : section)) });

  return (
    <>
      <div className="editor-section-head">
        <p className="section-label">Información legal</p>
        <h2 id="editor-section-title">Temas legales</h2>
        <p>Los textos que aparecen al pie de tu página. Están redactados para que puedas adaptarlos a tu situación.</p>
      </div>
      <div className="doc-tabs" role="group" aria-label="Texto legal para editar">
        {LEGAL_KEYS.map((item) => (
          <button key={item} type="button" aria-pressed={key === item} onClick={() => setKey(item)} title={DOCS[item].hint}>{DOCS[item].name}</button>
        ))}
      </div>
      <p className="editor-help">{DOCS[key].hint}</p>
      <div className="editor-form">
        <Field label="Título" value={doc.title} onChange={(value) => patch({ title: value })} max={90} />
        <Field label="Párrafo inicial" value={doc.intro} onChange={(value) => patch({ intro: value })} multiline counter />
        <div className="legal-sections">
          {doc.sections.map((section, index) => (
            <div key={index} className="legal-section">
              <div className="legal-section-head">
                <span>Apartado {index + 1}</span>
                <button type="button" className="icon-button delete-action" aria-label={`Eliminar el apartado ${index + 1}`} onClick={() => patch({ sections: doc.sections.filter((_, i) => i !== index) })}><Trash /></button>
              </div>
              <Field label="Encabezado" value={section.heading} onChange={(value) => setSection(index, { heading: value })} max={120} />
              <Field label="Texto" value={section.body} onChange={(value) => setSection(index, { body: value })} multiline rows={4} max={1500} hint="Separa los párraffos con una línea en blanco." />
            </div>
          ))}
        </div>
        <button type="button" className="garden-btn secondary add-crop" onClick={() => patch({ sections: [...doc.sections, { heading: "", body: "" }] })}><Plus /><span>Añadir apartado</span></button>
        <p className="legal-note"><Shield /><span>Puedes escribir {"{email}"} donde quieras que aparezca tu correo de contacto. Estos textos son un punto de partida genérico: revísalos y adáptalos a la legislación de tu país antes de publicarlos; no sustituyen el asesoramiento de un profesional.</span></p>
      </div>
    </>
  );
}
