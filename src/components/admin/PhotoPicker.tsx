import { useState } from "react";
import { PHOTO_LIBRARY, resolveImage } from "@/data/images";
import { Leaf } from "../Icons";
import Field from "./Field";

/** Selector de fotografía: biblioteca propia, sin foto (opcional) o un enlace HTTPS. */
export default function PhotoPicker({ value, onChange, legend, allowEmpty = false }: {
  value: string; onChange: (value: string) => void; legend: string; allowEmpty?: boolean;
}) {
  const known = PHOTO_LIBRARY.some((photo) => photo.path === value) || (allowEmpty && value === "");
  const [custom, setCustom] = useState(!known);
  const choose = (path: string) => { setCustom(false); onChange(path); };
  return (
    <>
      <fieldset className="photo-choice">
        <legend>{legend}</legend>
        <div>
          {allowEmpty && (
            <button type="button" className="photo-none" aria-pressed={!custom && value === ""} aria-label="Sin fotografía" onClick={() => choose("")}>
              <Leaf /><span>Sin foto</span>
            </button>
          )}
          {PHOTO_LIBRARY.map((photo) => (
            <button key={photo.path} type="button" aria-label={`Usar foto: ${photo.label}`} aria-pressed={!custom && value === photo.path} onClick={() => choose(photo.path)}>
              <img src={resolveImage(photo.path)} alt="" /><span>{photo.label}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <button type="button" className="text-button self-start" onClick={() => { const next = !custom; setCustom(next); onChange(next ? "" : PHOTO_LIBRARY[0].path); }}>
        {custom ? "Usar una foto de la biblioteca" : "Usar mi propia imagen"}
      </button>
      {custom && <Field label="URL de la fotografía" type="url" value={value} onChange={onChange} max={2048} placeholder="https://..." hint="Pega el enlace HTTPS directo a una imagen que tengas permiso para usar." />}
    </>
  );
}
