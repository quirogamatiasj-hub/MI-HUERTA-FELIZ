import type { Tip } from "@/data/types";
import { resolveImage } from "@/data/images";
import { ArrowDown, ArrowUp, Leaf, Pencil, Plus, Trash } from "../Icons";
import Field from "./Field";

export default function TipsTab({ tips, intro, onIntro, onAdd, onEdit, onRemove, onMove }: {
  tips: Tip[]; intro: string; onIntro: (value: string) => void; onAdd: () => void;
  onEdit: (tip: Tip) => void; onRemove: (tip: Tip) => void; onMove: (index: number, offset: number) => void;
}) {
  return (
    <>
      <div className="editor-section-head">
        <p className="section-label">Notas del cuaderno</p>
        <h2 id="editor-section-title">Consejos de la huertita</h2>
        <p>Escribe un consejo breve, elige su tema y publícalo. Puedes cambiar el orden en que se muestran.</p>
      </div>
      <div className="editor-form">
        <Field label="Introducción de la sección" value={intro} onChange={onIntro} max={220} multiline required={false} counter hint="Opcional. Si la dejas vacía, se mostrará un texto predeterminado." />
        <div className="edit-crop-list">
          {tips.map((tip, index) => (
            <div key={tip.id} className="edit-crop-row edit-tip-row">
              <div className="edit-thumb">{tip.image ? <img src={resolveImage(tip.image)} alt="" /> : <Leaf />}</div>
              <div className="grow min-w-0">
                <small>{tip.topic}</small>
                <h3>{tip.title}</h3>
                {tip.body && <p className="tip-row-text">{tip.body}</p>}
                <div className="move-buttons">
                  <button type="button" disabled={index === 0} onClick={() => onMove(index, -1)} aria-label={`Subir ${tip.title}`}><ArrowUp />Subir</button>
                  <button type="button" disabled={index === tips.length - 1} onClick={() => onMove(index, 1)} aria-label={`Bajar ${tip.title}`}><ArrowDown />Bajar</button>
                </div>
              </div>
              <button type="button" className="icon-button" aria-label={`Editar consejo ${tip.title}`} onClick={() => onEdit(tip)}><Pencil /></button>
              <button type="button" className="icon-button delete-action" aria-label={`Eliminar consejo ${tip.title}`} onClick={() => onRemove(tip)}><Trash /></button>
            </div>
          ))}
        </div>
        {!tips.length && <p className="editor-help">Todavía no hay consejos. Añade el primero: la sección aparecerá en tu web cuando publiques.</p>}
        <button type="button" disabled={tips.length >= 60} className="garden-btn secondary add-crop" onClick={onAdd}><Plus /><span>Añadir consejo</span></button>
      </div>
    </>
  );
}
