import { useState, type FormEvent } from "react";
import type { Crop } from "@/data/types";
import { validateCrop } from "../../../shared/validate.mjs";
import Dialog from "../Dialog";
import { Check } from "../Icons";
import Field from "./Field";
import PhotoPicker from "./PhotoPicker";

export default function CropEditor({ crop, isNew, onSave, onClose }: { crop: Crop; isNew: boolean; onSave: (crop: Crop) => void; onClose: () => void }) {
  const [form, setForm] = useState<Crop>({ ...crop });
  const [steps, setSteps] = useState(crop.steps.join("\n"));
  const [error, setError] = useState("");
  const set = (key: keyof Crop, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value: Crop = { ...form, name: form.name.trim(), steps: steps.split("\n").map((step) => step.trim()).filter(Boolean) };
    const problem = validateCrop(value);
    if (problem) { setError(problem); return; }
    onSave(value);
  };
  return (
    <Dialog title={isNew ? "Nuevo cultivo" : "Editar cultivo"} eyebrow="Cuaderno de la huerta" onClose={onClose} className="edit-crop-dialog">
      <form onSubmit={submit} className="editor-form" noValidate>
        <div className="form-pair">
          <Field label="Nombre del cultivo" value={form.name} onChange={(value) => set("name", value)} max={70} placeholder="Por ejemplo: Rábanos en maceta" />
          <div className="editor-field">
            <div className="field-label"><label htmlFor="crop-category">Categoría</label></div>
            <select id="crop-category" value={form.category} onChange={(event) => set("category", event.target.value)}>
              <option>Hortalizas</option>
              <option>Aromáticas</option>
            </select>
          </div>
        </div>
        <Field label="Descripción breve" value={form.summary} onChange={(value) => set("summary", value)} multiline counter />
        <PhotoPicker value={form.image} onChange={(value) => set("image", value)} legend="Fotografía de la ficha" />
        <Field label="Luz" value={form.light} onChange={(value) => set("light", value)} max={450} placeholder="¿Qué luz necesita esta planta?" />
        <Field label="Riego" value={form.water} onChange={(value) => set("water", value)} max={450} placeholder="¿Cómo saber cuándo regar?" />
        <Field label="Recipiente" value={form.pot} onChange={(value) => set("pot", value)} max={450} placeholder="Tamaño y tipo de maceta" />
        <Field label="Pasos para cultivar" value={steps} onChange={setSteps} max={7800} multiline hint="Escribe un paso por línea. Se mostrarán numerados en la ficha." />
        <Field label="Consejo de la huertita (opcional)" value={form.tip} onChange={(value) => set("tip", value)} max={500} multiline required={false} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="editor-form-actions">
          <button className="garden-btn secondary" type="button" onClick={onClose}>Cancelar</button>
          <button className="garden-btn primary"><Check /><span>Guardar en borrador</span></button>
        </div>
      </form>
    </Dialog>
  );
}
