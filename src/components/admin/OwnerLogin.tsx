import { useState, type FormEvent } from "react";
import { request } from "@/data/GardenContext";
import { Eye, Lock } from "../Icons";
import Dialog from "../Dialog";

export function ChangePassword({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    if (next !== repeat) { setError("Las contraseñas nuevas no coinciden."); return; }
    setBusy(true);
    try { await request("/api/admin/password", "POST", { current, next }); onSuccess(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <Dialog title="Cambiar contraseña" eyebrow="Seguridad del propietario" onClose={onClose} className="login-dialog"><p className="editor-help">La nueva clave cerrará todas las sesiones. Tus textos, cultivos y borradores se conservarán.</p><form className="editor-form" onSubmit={submit}>
    <label className="editor-field"><span>Contraseña actual</span><input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required maxLength={128} /></label>
    <label className="editor-field"><span>Nueva contraseña</span><input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} minLength={12} maxLength={128} required /><small>Utiliza al menos 12 caracteres.</small></label>
    <label className="editor-field"><span>Repite la nueva contraseña</span><input type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} required maxLength={128} /></label>
    {error && <p className="form-error" role="alert">{error}</p>}<button disabled={busy} className="garden-btn primary"><Lock />{busy ? "Guardando…" : "Actualizar contraseña"}</button>
  </form></Dialog>;
}

export default function OwnerLogin({ onClose, onSuccess, configured }: { onClose: () => void; onSuccess: () => void; configured: boolean }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const login = async (event: FormEvent) => {
    event.preventDefault(); setError(""); setBusy(true);
    try { await request("/api/admin/login", "POST", { password }); onSuccess(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  return <Dialog title="Acceso del propietario" eyebrow="Mi Huertita Feliz" className="login-dialog" onClose={onClose}>
    <p className="editor-help">Inicia sesión para publicar los cambios de tu huertita. Los visitantes solo pueden ver el contenido publicado.</p>
    <form className="editor-form" onSubmit={login}>
      <label className="editor-field"><span>Contraseña de administración</span><span className="password-field"><input type={show ? "text" : "password"} autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} required maxLength={128} /><button type="button" aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={show} onClick={() => setShow(!show)}><Eye /></button></span></label>
      {error && <p role="alert" className="form-error">{error}</p>}
      <button className="garden-btn primary" disabled={busy}><Lock />{busy ? "Verificando…" : "Iniciar sesión"}</button>
    </form>
    <details className="access-help" open={!configured || undefined}><summary>¿Cómo obtengo mi contraseña?</summary><p>Desde la consola privada del alojamiento, ejecuta <code>npm run admin:clave</code>. Se generará una nueva contraseña y se cerrarán las sesiones anteriores. Nunca la compartas con los visitantes.</p></details>
  </Dialog>;
}