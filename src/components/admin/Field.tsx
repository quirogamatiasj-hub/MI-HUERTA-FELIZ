import { useId } from "react";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  /** Muestra un contador de caracteres junto a la etiqueta. */
  counter?: boolean;
};

export default function Field({ label, value, onChange, max = 250, multiline = false, rows = 3, hint, required = true, type = "text", placeholder = "", counter = false }: FieldProps) {
  const id = useId();
  const props = { id, value, maxLength: max, required, placeholder, "aria-describedby": hint ? `${id}-hint` : undefined };
  return (
    <div className="editor-field">
      <div className="field-label">
        <label htmlFor={id}>{label}</label>
        {counter && <span>{value.length}/{max}</span>}
      </div>
      {multiline ? <textarea {...props} rows={rows} onChange={(event) => onChange(event.target.value)} /> : <input {...props} type={type} onChange={(event) => onChange(event.target.value)} />}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}
