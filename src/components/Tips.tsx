import { useState, type CSSProperties } from "react";
import { useGarden } from "@/data/GardenContext";
import { resolveImage } from "@/data/images";
import type { Tip, TipTopic } from "@/data/types";
import { MotionGroup, tilt } from "@/motion";
import CommunityButton from "./CommunityButton";
import Dialog from "./Dialog";
import { ArrowRight, ArrowUpRight, Basket, BookOpen, Droplet, Leaf, Pot, Seedling, Sun } from "./Icons";

const TOPIC_ICONS: Record<TipTopic, typeof Sun> = {
  Siembra: Seedling, Riego: Droplet, "Luz y clima": Sun, "Suelo y sustrato": Pot, Cuidados: Leaf, Cosecha: Basket,
};
const DEFAULT_INTRO = "Pequeños gestos que suman: observa con calma, prueba con pocas plantas y aprende de lo que ves.";
const lines = (body: string) => body.split("\n").map((line) => line.trim()).filter(Boolean);

function TipSheet({ tip, onOpenCommunity, onClose }: { tip: Tip; onOpenCommunity: () => void; onClose: () => void }) {
  const { site } = useGarden();
  return (
    <Dialog title={tip.title} eyebrow={`Consejo de la huertita / ${tip.topic}`} onClose={onClose} className="crop-dialog">
      {tip.image ? <div className="tip-sheet-media"><img src={resolveImage(tip.image)} alt="" decoding="async" /></div> : null}
      <div className="tip-sheet">{lines(tip.body).map((text, index) => <p key={index}>{text}</p>)}</div>
      <p className="fine-print">Adapta cada consejo a tu clima, a la estación y a la variedad que cultives.</p>
      <div className="tip-sheet-actions">
        <a className="garden-btn primary" href={site.links.hotmart} target="_blank" rel="sponsored noopener noreferrer"><span>Ver la guía completa</span><ArrowUpRight /></a>
        <CommunityButton onOpenCommunity={onOpenCommunity} />
      </div>
    </Dialog>
  );
}

function TipCard({ tip, index, number, onOpen }: { tip: Tip; index: number; number: number; onOpen: () => void }) {
  const Icon = TOPIC_ICONS[tip.topic] ?? Leaf;
  const parts = lines(tip.body);
  const clamped = tip.body.length > 230 || parts.length > 2;
  return (
    <button
      type="button"
      className="tip-card tilt"
      data-topic={tip.topic}
      aria-label={`Leer el consejo ${tip.title}`}
      onClick={onOpen}
      onPointerMove={(event) => tilt(event.currentTarget, event)}
      onPointerLeave={(event) => tilt(event.currentTarget, null)}
      style={{ "--motion-order": index } as CSSProperties}
    >
      <div className="tip-media">
        {tip.image ? <img src={resolveImage(tip.image)} alt="" loading="lazy" decoding="async" /> : <div className="tip-emblem"><span className="tip-seal"><Icon /></span></div>}
        <span className="tip-number">N.º {String(number).padStart(2, "0")}</span>
      </div>
      <div className="tip-body">
        <p className="tip-topic">{tip.topic}</p>
        <h3>{tip.title}</h3>
        <p className={clamped ? "tip-text is-clamped" : "tip-text"}>{parts[0] ?? ""}</p>
        <span className="tip-more"><BookOpen />Leer consejo</span>
      </div>
    </button>
  );
}

export default function Tips({ onOpenCommunity }: { onOpenCommunity: () => void }) {
  const { site } = useGarden();
  const [topic, setTopic] = useState<"Todos" | TipTopic>("Todos");
  const [selected, setSelected] = useState<Tip | null>(null);
  const [limit, setLimit] = useState(6);
  const tips = site.tips;
  if (!tips.length) return null;

  const topics = Array.from(new Set(tips.map((tip) => tip.topic)));
  const items = topic !== "Todos" ? tips.filter((tip) => tip.topic === topic) : tips;

  return (
    <section id="consejos" className="tips-section" aria-labelledby="tips-title">
      <div className="garden-wrap">
        <div className="tips-heading">
          <MotionGroup as="div" stagger={90}>
            <p className="section-label"><span className="label-line" />Notas del cuaderno</p>
            <h2 id="tips-title" className="garden-h2">Consejos de la <em>huertita</em></h2>
            <p className="tips-intro">{site.tipsIntro.trim() || DEFAULT_INTRO}</p>
          </MotionGroup>
          {topics.length > 1 ? (
            <div className="crop-filters" role="group" aria-label="Filtrar consejos por tema">
              {(["Todos", ...topics] as const).map((value) => (
                <button key={value} type="button" aria-pressed={topic === value} onClick={() => setTopic(value)}>{value}</button>
              ))}
            </div>
          ) : null}
        </div>

        <MotionGroup as="ol" className="tip-grid" stagger={90} revealOnMount key={topic} ariaLive="polite">
          {items.slice(0, limit).map((tip, index) => (
            <li key={tip.id}>
              <TipCard tip={tip} index={index} number={tips.indexOf(tip) + 1} onOpen={() => setSelected(tip)} />
            </li>
          ))}
        </MotionGroup>

        {items.length === 0 && (
          <div className="empty-crops">
            <Leaf />
            <h3>Todavía no hay consejos en este tema</h3>
            <p>Puedes ver todos los consejos publicados.</p>
            <button className="text-button" onClick={() => setTopic("Todos")}>Ver todos los consejos</button>
          </div>
        )}
        {items.length > limit && <button type="button" className="garden-btn secondary more-crops" onClick={() => setLimit(limit + 6)}><span>Ver más consejos</span><ArrowRight /></button>}
      </div>
      {selected && <TipSheet tip={selected} onOpenCommunity={onOpenCommunity} onClose={() => setSelected(null)} />}
    </section>
  );
}

/** Cinta con los nombres de los cultivos publicados en el panel. */
export function CropRibbon() {
  const { site } = useGarden();
  const names = site.crops.map((crop) => crop.name.trim()).filter(Boolean);
  if (!names.length) return null;
  const items = Array.from({ length: Math.max(14, names.length) }, (_, index) => names[index % names.length]);
  return (
    <div className="crop-ribbon" aria-hidden="true">
      <div className="ribbon-track">
        {[0, 1].map((group) => (
          <ul key={group}>{items.map((name, index) => <li key={index}>{name}<Leaf /></li>)}</ul>
        ))}
      </div>
    </div>
  );
}
