import { useEffect, useState } from "react";
import { ApiError, DRAFT_KEY, INITIAL_SITE, LEGACY_DRAFT_KEY, request, useGarden } from "@/data/GardenContext";
import type { Crop, LegalDoc, LegalKey, Publication, SiteContent, Tip } from "@/data/types";
import { normalizeSite, validateSite } from "../../../shared/validate.mjs";
import { IMAGES, PICTURES } from "@/data/images";
import { ArrowRight, ArrowUpRight, Chart, Check, Eye, Leaf, LinkIcon, Lock, Pencil, Plus, Shield, Sprout, Trash } from "../Icons";
import { Logo } from "../ui";
import { CropPhoto } from "../CropLibrary";
import Dialog from "../Dialog";
import CropEditor from "./CropEditor";
import Field from "./Field";
import OwnerLogin, { ChangePassword } from "./OwnerLogin";
import TipEditor from "./TipEditor";
import TipsTab from "./TipsTab";
import StatsTab from "./StatsTab";
import LegalTab from "./LegalTab";

type Tab = "contenido" | "cultivos" | "consejos" | "visitas" | "legales" | "enlaces";
const tabs = [
  { key: "contenido", name: "Portada y textos", short: "Textos", icon: Pencil, anchor: "inicio" },
  { key: "cultivos", name: "Fichas de cultivo", short: "Cultivos", icon: Sprout, anchor: "cultivos" },
  { key: "consejos", name: "Consejos", short: "Consejos", icon: Leaf, anchor: "consejos" },
  { key: "visitas", name: "Visitas", short: "Visitas", icon: Chart, anchor: "inicio" },
  { key: "legales", name: "Temas legales", short: "Legales", icon: Shield, anchor: "pie" },
  { key: "enlaces", name: "Enlaces y comunidad", short: "Enlaces", icon: LinkIcon, anchor: "guia" },
] as const;
const linkFields = [
  ["hotmart", "Enlace de afiliado de Hotmart", "Todos los botones de la guía utilizarán este enlace."],
  ["whatsapp", "Invitación de WhatsApp", "Al añadir la invitación, todos los botones de comunidad abrirán tu grupo. Si está vacío, se mostrará el panel de contacto."],
  ["instagram", "Instagram", ""], ["tiktok", "TikTok", ""], ["facebook", "Facebook", ""],
] as const;

function newId(prefix: string) {
  const random = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${random}`;
}

function readDraft(live: Publication): Publication {
  try {
    localStorage.removeItem(LEGACY_DRAFT_KEY);
    const value = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
    const site = value?.site ? (normalizeSite(value.site, INITIAL_SITE) as SiteContent) : null;
    if (site && Number.isSafeInteger(value.revision) && !validateSite(site)) return { revision: value.revision, site };
  } catch { /* Un borrador dañado nunca debe ocultar el contenido publicado. */ }
  return structuredClone(live);
}

function Workspace() {
  const { live, online, accept, preview, reload } = useGarden();
  const [draft, setDraft] = useState<Publication>(() => readDraft(live));
  const [tab, setTab] = useState<Tab>(() => tabs.find((v) => location.hash.endsWith("/" + v.key))?.key || "contenido");
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [changePassword, setChangePassword] = useState(false);
  const [login, setLogin] = useState<"access" | "publish" | null>(null);
  const [confirm, setConfirm] = useState<"publish" | "discard" | null>(null);
  const [editing, setEditing] = useState<{ crop: Crop; isNew: boolean } | null>(null);
  const [removing, setRemoving] = useState<Crop | null>(null);
  const [editingTip, setEditingTip] = useState<{ tip: Tip; isNew: boolean } | null>(null);
  const [removingTip, setRemovingTip] = useState<Tip | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [localSaved, setLocalSaved] = useState(true);
  const dirty = JSON.stringify(draft.site) !== JSON.stringify(live.site);
  const stale = dirty && draft.revision !== live.revision;

  useEffect(() => {
    void request<{ authenticated: boolean; configured: boolean }>("/api/admin/session").then((session) => { setAuthenticated(session.authenticated); setConfigured(session.configured); }).catch(() => {});
  }, []);
  useEffect(() => {
    if (!message || error) return;
    const timeout = window.setTimeout(() => setMessage(""), 6000);
    return () => clearTimeout(timeout);
  }, [message, error]);
  useEffect(() => {
    try {
      if (dirty) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      else localStorage.removeItem(DRAFT_KEY);
      setLocalSaved(true);
    } catch { setLocalSaved(false); }
  }, [draft, dirty]);

  function update(values: Partial<SiteContent>) {
    setDraft((d) => ({ ...d, site: { ...d.site, ...values } })); setMessage(""); setError("");
  }
  function selectTab(value: Tab) { setTab(value); history.replaceState(null, "", "#admin/" + value); }
  function newCrop() {
    setEditing({ isNew: true, crop: { id: newId("cultivo"), name: "", category: "Hortalizas", image: IMAGES.hero, summary: "", light: "", water: "", pot: "", steps: [], tip: "" } });
  }
  function newTip() {
    setEditingTip({ isNew: true, tip: { id: newId("consejo"), title: "", topic: "Cuidados", body: "", image: "" } });
  }
  function moveTip(index: number, offset: number) {
    const next = [...draft.site.tips];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ tips: next });
  }
  function prepare(action: "preview" | "publish") {
    const problem = validateSite(draft.site);
    if (problem) { setError(problem); return; }
    setError("");
    if (action === "preview") {
      preview(structuredClone(draft.site));
      const anchor = tab === "consejos" && !draft.site.tips.length ? "inicio" : tabs.find((v) => v.key === tab)?.anchor ?? "inicio";
      location.hash = anchor;
      return;
    }
    if (!online) { setError("La publicación necesita el servidor de Mi Huertita Feliz. Tu borrador está disponible para la vista previa."); return; }
    if (!authenticated) setLogin("publish"); else setConfirm("publish");
  }
  async function publish() {
    setBusy(true); setError("");
    try {
      const next = await request<Publication>("/api/content", "PUT", draft);
      accept(next); setDraft(next); preview(null); setMessage("Cambios publicados. Ya están disponibles para todos los visitantes."); setConfirm(null);
    } catch (e) {
      setConfirm(null); setError((e as Error).message);
      if (e instanceof ApiError && e.status === 401) { setAuthenticated(false); setLogin("publish"); }
      if (e instanceof ApiError && e.status === 409) void reload().catch(() => {});
    } finally { setBusy(false); }
  }
  async function discard() {
    setBusy(true);
    try { setDraft(structuredClone(online ? await reload() : live)); setError(""); setMessage("Borrador descartado. Estás viendo el contenido publicado."); }
    catch (e) { setError((e as Error).message); }
    finally { setConfirm(null); setBusy(false); }
  }
  async function logout() {
    try { await request("/api/admin/logout", "POST", {}); setAuthenticated(false); setMessage("Sesión cerrada. Tu borrador permanece en este navegador."); }
    catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="admin-page">
      <header className="admin-masthead">
        <div className="garden-wrap">
          <Logo />
          <div className="admin-top-actions">
            <a href="/#inicio" className="back-site" aria-label="Volver al sitio"><span>Volver al sitio</span> <ArrowUpRight /></a>
            <button type="button" className="admin-entry" onClick={() => authenticated ? void logout() : setLogin("access")}><Lock />{authenticated ? "Cerrar sesión" : "Acceder"}</button>
          </div>
        </div>
      </header>
      <main className="garden-wrap admin-layout" id="contenido">
        <p className="section-label"><span className="label-line" />Mi espacio de edición</p>
        <div className="admin-heading">
          <div><h1>Administración <em>de la huerta</em></h1><p>Cuida el contenido de tu web, igual que cuidas tus plantas.</p></div>
          <span className="owner-state"><span />{authenticated ? "Sesión del propietario" : "Modo borrador"}</span>
        </div>
        <div className="editor-tabs" role="group" aria-label="Secciones del editor">
          {tabs.map(({ key, name, short, icon: Icon }) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => selectTab(key)}><Icon /><span className="tab-name">{name}</span><span className="tab-short">{short}</span></button>)}
        </div>
        {!online && <div className="editor-notice"><p>Sin conexión al servidor de publicación. Puedes trabajar en un borrador local.</p><button type="button" className="text-button" onClick={() => void reload().then(() => setMessage("Conexión restablecida.")).catch((e: Error) => setError(e.message))}>Reintentar conexión</button></div>}
        {stale && <div className="editor-notice"><p>El sitio ha cambiado desde que comenzaste este borrador. Puedes previsualizarlo, pero no sobrescribir la versión nueva.</p><button type="button" className="text-button" onClick={() => setConfirm("discard")}>Cargar la versión publicada</button></div>}
        <div className="editor-main">
          <section className="editor-workspace" aria-labelledby="editor-section-title">
            {tab === "contenido" && (
              <>
                <div className="editor-section-head"><p className="section-label">Contenido del sitio</p><h2 id="editor-section-title">Portada y textos</h2><p>Escribe con tu propia voz. Podrás revisar el resultado antes de publicarlo.</p></div>
                <div className="editor-form">
                  <Field label="Título principal" value={draft.site.title} onChange={(value) => update({ title: value })} max={110} />
                  <Field label="Texto de bienvenida" value={draft.site.subtitle} onChange={(value) => update({ subtitle: value })} multiline />
                  <Field label="Introducción a los cultivos" value={draft.site.collectionIntro} onChange={(value) => update({ collectionIntro: value })} max={220} multiline />
                  <Field label="Descripción de la guía" value={draft.site.guideDescription} onChange={(value) => update({ guideDescription: value })} max={800} multiline hint="Utiliza únicamente información oficial del producto. No añadas precios ni promesas de resultados." />
                </div>
              </>
            )}
            {tab === "enlaces" && (
              <>
                <div className="editor-section-head"><p className="section-label">Destinos de tus botones</p><h2 id="editor-section-title">Enlaces y comunidad</h2><p>Actualiza tus enlaces una sola vez para cambiarlos en toda la página.</p></div>
                <div className="editor-form">
                  {linkFields.map(([key, label, hint]) => (
                    <Field key={key} label={label} type="url" value={draft.site.links[key]} onChange={(value) => update({ links: { ...draft.site.links, [key]: value.trim() } })} hint={hint || "Deja el campo vacío para ocultar esta red social."} placeholder={key === "whatsapp" ? "https://chat.whatsapp.com/..." : "https://..."} required={key === "hotmart"} max={2048} />
                  ))}
                  <Field label="Correo de contacto" type="email" value={draft.site.contactEmail} onChange={(value) => update({ contactEmail: value.trim() })} max={120} hint="Aparece en el pie de página y en los textos legales." />
                </div>
              </>
            )}
            {tab === "cultivos" && (
              <>
                <div className="editor-section-head"><p className="section-label">Tu biblioteca</p><h2 id="editor-section-title">Fichas de cultivo</h2><p>Añade una planta, explica sus cuidados y comparte lo que has aprendido.</p></div>
                <div className="edit-crop-list">
                  {draft.site.crops.map((crop) => (
                    <div key={crop.id} className="edit-crop-row">
                      <div className="edit-thumb"><CropPhoto crop={crop} /></div>
                      <div className="grow min-w-0"><small>{crop.category}</small><h3>{crop.name}</h3></div>
                      <button type="button" className="icon-button" aria-label={`Editar ${crop.name}`} onClick={() => setEditing({ crop, isNew: false })}><Pencil /></button>
                      <button type="button" className="icon-button delete-action" aria-label={`Eliminar ${crop.name}`} onClick={() => setRemoving(crop)}><Trash /></button>
                    </div>
                  ))}
                </div>
                {!draft.site.crops.length && <p className="editor-help">Tu biblioteca está vacía. Crea la primera ficha para empezar.</p>}
                <button type="button" disabled={draft.site.crops.length >= 60} className="garden-btn secondary add-crop" onClick={newCrop}><Plus /><span>Añadir cultivo</span></button>
              </>
            )}
            {tab === "consejos" && (
              <TipsTab
                tips={draft.site.tips} intro={draft.site.tipsIntro}
                onIntro={(value) => update({ tipsIntro: value })} onAdd={newTip}
                onEdit={(tip) => setEditingTip({ tip, isNew: false })} onRemove={setRemovingTip} onMove={moveTip}
              />
            )}
            {tab === "visitas" && <StatsTab authenticated={authenticated} onLogin={() => setLogin("access")} />}
            {tab === "legales" && (
              <LegalTab legal={draft.site.legal} onChange={(legal: Record<LegalKey, LegalDoc>) => update({ legal })} />
            )}
          </section>
          <aside className="editor-publish">
            <div className="editor-aside-photo"><img src={PICTURES.heroMobile} alt="" /></div>
            <div className="editor-aside-content">
              <p className="section-label"><Leaf />Publicación</p>
              <h2>Tu próxima versión</h2>
              <p>{authenticated ? "Revisa tus cambios y publícalos cuando estén listos." : "Prueba los cambios en este dispositivo. Solo el propietario puede publicarlos para todos."}</p>
              <button type="button" className="garden-btn secondary" onClick={() => prepare("preview")}><Eye />Vista previa</button>
              <button type="button" className="garden-btn primary" disabled={!dirty || stale || busy} onClick={() => prepare("publish")}><ArrowUpRight />Publicar cambios</button>
              <p className="save-status" role="status"><Check />{!localSaved ? "El navegador no permite guardar el borrador." : dirty ? "Borrador guardado en este navegador" : "Sin cambios pendientes"}</p>
              {dirty && <button type="button" className="text-button discard-button" onClick={() => setConfirm("discard")}>Descartar borrador</button>}
            </div>
          </aside>
        </div>
        {(error || message) && <div className={`editor-feedback ${error ? "error" : "success"}`} role={error ? "alert" : "status"}>{error || message}<button type="button" onClick={() => { setError(""); setMessage(""); }} aria-label="Cerrar aviso">Cerrar</button></div>}
        <div className="admin-footnote"><Lock /><p>Los pagos de la guía se realizan únicamente en Hotmart.</p>{authenticated && <button type="button" className="text-button ml-auto" onClick={() => setChangePassword(true)}>Cambiar contraseña</button>}</div>
      </main>
      {login && <OwnerLogin configured={configured} onClose={() => setLogin(null)} onSuccess={() => { setAuthenticated(true); setConfigured(true); if (login === "publish") setConfirm("publish"); setLogin(null); setError(""); setMessage("Sesión iniciada. Ya puedes publicar tus cambios."); }} />}
      {changePassword && <ChangePassword onClose={() => setChangePassword(false)} onSuccess={() => { setChangePassword(false); setAuthenticated(false); setError(""); setMessage("Contraseña actualizada. Accede de nuevo con tu nueva clave."); }} />}
      {editing && <CropEditor crop={editing.crop} isNew={editing.isNew} onClose={() => setEditing(null)} onSave={(crop) => { update({ crops: editing.isNew ? [...draft.site.crops, crop] : draft.site.crops.map((c) => c.id === crop.id ? crop : c) }); setEditing(null); setMessage("Ficha guardada en el borrador. Publica los cambios para compartirla."); }} />}
      {editingTip && <TipEditor tip={editingTip.tip} isNew={editingTip.isNew} onClose={() => setEditingTip(null)} onSave={(tip) => { update({ tips: editingTip.isNew ? [tip, ...draft.site.tips] : draft.site.tips.map((t) => t.id === tip.id ? tip : t) }); setEditingTip(null); setMessage("Consejo guardado en el borrador. Publica los cambios para compartirlo."); }} />}
      {removing && <Dialog title="¿Eliminar esta ficha?" eyebrow="Edición de cultivos" onClose={() => setRemoving(null)}><p className="editor-help">«{removing.name}» se quitará del borrador. La ficha pública no cambiará hasta que publiques.</p><div className="editor-form-actions"><button type="button" className="garden-btn secondary" onClick={() => setRemoving(null)}>Conservar ficha</button><button type="button" className="garden-btn danger" onClick={() => { update({ crops: draft.site.crops.filter((c) => c.id !== removing.id) }); setRemoving(null); }}>Eliminar del borrador</button></div></Dialog>}
      {removingTip && <Dialog title="¿Eliminar este consejo?" eyebrow="Consejos de la huertita" onClose={() => setRemovingTip(null)}><p className="editor-help">«{removingTip.title}» se quitará del borrador. El consejo público no cambiará hasta que publiques.</p><div className="editor-form-actions"><button type="button" className="garden-btn secondary" onClick={() => setRemovingTip(null)}>Conservar consejo</button><button type="button" className="garden-btn danger" onClick={() => { update({ tips: draft.site.tips.filter((t) => t.id !== removingTip.id) }); setRemovingTip(null); }}>Eliminar del borrador</button></div></Dialog>}
      {confirm && <Dialog title={confirm === "publish" ? "¿Publicar los cambios?" : "¿Descartar el borrador?"} eyebrow="Mi Huertita Feliz" onClose={() => { if (!busy) setConfirm(null); }}><p className="editor-help">{confirm === "publish" ? "Los textos, los enlaces, las fichas, los consejos y los textos legales de este borrador sustituirán el contenido publicado. Los cambios serán visibles para todos los visitantes." : "Se perderán los cambios que todavía no hayas publicado en este navegador. El sitio público no se modificará."}</p><div className="editor-form-actions"><button type="button" disabled={busy} className="garden-btn secondary" onClick={() => setConfirm(null)}>Cancelar</button><button type="button" disabled={busy} className="garden-btn primary" onClick={() => void (confirm === "publish" ? publish() : discard())}>{busy ? "Guardando…" : confirm === "publish" ? "Sí, publicar" : "Descartar cambios"}<ArrowRight /></button></div></Dialog>}
    </div>
  );
}

export default function AdminPanel() {
  const { ready } = useGarden();
  return ready ? <Workspace /> : <main className="loading-editor" aria-live="polite"><Sprout /><p>Preparando tu espacio de edición…</p></main>;
}
