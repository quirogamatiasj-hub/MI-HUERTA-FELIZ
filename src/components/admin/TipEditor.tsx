import { useState, type FormEvent } from "react";
import type { Tip, TipTopic } from "@/data/types";
import { TIP_TOPICS, validateTip } from "../../../shared/validate.mjs";
import Dialog from "../Dialog";
import { Check } from "../Icons";
import Field from "./Field";
import PhotoPicker from "./PhotoPicker";

export default function TipEditor({ tip, isNew, onSave, onClose }: { tip: Tip; isNew: boolean; onSave: (tip: Tip) => void; onClose: () => void }) {
  const [form, setForm] = useState<Tip>({ ...tip });
  const [error, setError] = useState("");
  const set = <K extends keyof Tip>(key: K, value: Tip[K]) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: Tip = { ...form, title: form.title.trim(), body: form.body.trim() };
    const problem = validateTip(value);
    if (problem) { setError(problem); return; }
    onSave(value);
  };
  return (
    <Dialog title={isNew ? "Nuevo consejo" : "Editar consejo"} eyebrow="Consejos de la huertita" onClose={onClose} className="edit-crop-dialog">
      <form onSubmit={submit} className="editor-form" noValidate>
        <Field label="Título del consejo" value={form.title} onChange={(value) => set("title", value)} max={90} counter placeholder="Por ejemplo: Riega por la mañana" />
        <div className="editor-field">
          <div className="field-label"><label htmlFor="tip-topic">Tema</label></div>
          <select id="tip-topic" value={form.topic} onChange={(event) => set("topic", event.target.value as TipTopic)}>
            {TIP_TOPICS.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
          </select>
        </div>
        <Field label="Consejo" value={form.body} onChange={(value) => set("body", value)} max={1200} multiline rows={5} counter hint="Escribe un párrafo por línea. Cuenta qué hacer y por qué sirve." />
        <PhotoPicker value={form.image} onChange={(value) => set("image", value)} legend="Fotografía (opcional)" allowEmpty />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="editor-form-actions">
          <button className="garden-btn secondary" type="button" onClick={onClose}>Cancelar</button>
          <button className="garden-btn primary"><Check /><span>Guardar en borrador</span></button>
        </div>
      </form>
    </Dialog>
  );
}
