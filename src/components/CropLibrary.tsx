import { useState, type CSSProperties } from "react";
import { useGarden } from "@/data/GardenContext";
import { PICTURES, resolveImage } from "@/data/images";
import type { Crop, CropCategory } from "@/data/types";
import { MotionGroup, tilt } from "@/motion";
import Dialog from "./Dialog";
import { ArrowRight, ArrowUpRight, BookOpen, Droplet, Leaf, Pot, Seedling, Sun } from "./Icons";

export function CropPhoto({ crop, lazy = true }: { crop: Crop; lazy?: boolean }) {
  return (
    <img
      src={resolveImage(crop.image)}
      alt={crop.name}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
      onError={(event) => {
        const img = event.currentTarget;
        if (img.dataset.fallback) return;
        img.dataset.fallback = "1";
        img.src = PICTURES.hero;
      }}
    />
  );
}

function CropSheet({ crop, onClose }: { crop: Crop; onClose: () => void }) {
  const care = [{ icon: Sun, label: "Luz", value: crop.light }, { icon: Droplet, label: "Riego", value: crop.water }, { icon: Pot, label: "Recipiente", value: crop.pot }];
  return (
    <Dialog title={crop.name} eyebrow={`Cuaderno de cultivo / ${crop.category}`} onClose={onClose} className="crop-dialog">
      <div className="sheet-picture"><CropPhoto crop={crop} lazy={false} /></div>
      <p className="sheet-intro">{crop.summary}</p>
      <dl className="care-list">{care.map(({ icon: Icon, label, value }) => <div key={label}><dt><Icon />{label}</dt><dd>{value}</dd></div>)}</dl>
      <h3 className="sheet-heading">Manos a la tierra</h3>
      <ol className="sheet-steps">{crop.steps.map((step, index) => <li key={index}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>)}</ol>
      {crop.tip && <p className="sheet-tip"><Leaf /><span><strong>Un consejo de la huertita</strong>{crop.tip}</span></p>}
      <p className="fine-print">Adapta estos cuidados a tu clima y a la variedad que elijas.</p>
      <button className="garden-btn secondary" onClick={onClose}><span>Volver a los cultivos</span><ArrowRight /></button>
    </Dialog>
  );
}

export default function CropLibrary() {
  const { site } = useGarden();
  const [filter, setFilter] = useState<"Todos" | CropCategory>("Todos");
  const [selected, setSelected] = useState<Crop | null>(null);
  const [limit, setLimit] = useState(6);
  const items = site.crops.filter((crop) => filter === "Todos" || crop.category === filter);

  return (
    <section className="library-section" id="cultivos" aria-labelledby="library-title">
      <div className="garden-wrap">
        <div className="library-heading">
          <MotionGroup as="div" stagger={90}>
            <p className="section-label"><span className="label-line" />Cuaderno de la huerta</p>
            <h2 id="library-title">Ejemplos de <em>cultivo</em></h2>
            <p className="library-intro">{site.collectionIntro}</p>
          </MotionGroup>
          <div className="crop-filters" role="group" aria-label="Filtrar cultivos por categoría">
            {(["Todos", "Hortalizas", "Aromáticas"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>
            ))}
          </div>
        </div>

        <MotionGroup as="div" className="crop-grid" stagger={85} revealOnMount key={filter} ariaLive="polite">
          {items.slice(0, limit).map((crop, index) => (
            <button
              type="button"
              className="crop-card tilt"
              key={crop.id}
              style={{ "--motion-order": index } as CSSProperties}
              aria-label={`Ver ficha de ${crop.name}`}
              onClick={() => setSelected(crop)}
              onPointerMove={(event) => tilt(event.currentTarget, event)}
              onPointerLeave={(event) => tilt(event.currentTarget, null)}
            >
              <div className="crop-image">
                <CropPhoto crop={crop} />
                <span className="crop-category">{crop.category === "Aromáticas" ? <Leaf /> : <Seedling />}{crop.category === "Aromáticas" ? "Aromática" : "Hortaliza"}</span>
              </div>
              <div className="crop-caption"><h3>{crop.name}</h3><span className="card-arrow"><ArrowUpRight /></span></div>
              <p className="crop-summary">{crop.summary}</p>
              <span className="crop-read"><BookOpen />Leer ficha de cultivo</span>
            </button>
          ))}
        </MotionGroup>

        {items.length === 0 && (
          <div className="empty-crops">
            <Seedling />
            <h3>Aquí crecerán nuevas ideas</h3>
            <p>No hay fichas publicadas en esta categoría.</p>
            {filter !== "Todos" && <button className="text-button" onClick={() => setFilter("Todos")}>Ver todos los cultivos</button>}
          </div>
        )}
        {items.length > limit && <button className="garden-btn secondary more-crops" onClick={() => setLimit(limit + 6)}><span>Ver más cultivos</span><ArrowRight /></button>}
      </div>
      {selected && <CropSheet crop={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
