import { existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";

/** Orígenes y dispositivos admitidos: solo se guardan estas etiquetas, nunca datos de la persona. */
export const VISIT_SOURCES = ["Directo", "TikTok", "Facebook", "Instagram", "WhatsApp", "Google", "Otra web"];
export const VISIT_DEVICES = ["Celular", "Tableta", "Computadora"];

const IDLE_LIMIT = 30 * 60 * 1000; // Una visita termina tras 30 minutos sin actividad.
const MAX_STEP = 45 * 1000;        // Cada aviso suma como máximo 45 segundos.
const MIN_GAP = 8 * 1000;          // Avisos más seguidos no cuentan.
const RECENT = 40;

const dayKey = (ts) => {
  const date = new Date(ts);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const emptyDay = () => ({ visits: 0, seconds: 0, sources: {}, devices: {} });

/**
 * Estadísticas agregadas de visitas. No guarda direcciones IP, agentes de usuario
 * ni ningún dato personal: solo un identificador aleatorio por pestaña abierta,
 * que caduca a la media hora.
 */
export function createStats(directory) {
  const file = path.join(directory, "estadisticas.json");
  let data = { since: null, days: {}, sessions: {}, recent: [] };
  try {
    if (existsSync(file)) {
      const saved = JSON.parse(readFileSync(file, "utf8"));
      data = {
        since: saved.since ?? null,
        days: saved.days && typeof saved.days === "object" ? saved.days : {},
        sessions: {},
        recent: Array.isArray(saved.recent) ? saved.recent : [],
      };
    }
  } catch { /* Un archivo dañado empieza de cero; la web no depende de él. */ }

  let pending = false;
  let timer = null;
  const flush = () => {
    timer = null;
    if (!pending) return;
    pending = false;
    try {
      const tmp = `${file}.${randomBytes(6).toString("hex")}.tmp`;
      writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
      renameSync(tmp, file);
    } catch (error) { console.error("[Mi Huertita Feliz] No se pudieron guardar las estadísticas:", error.message); }
  };
  const save = () => {
    pending = true;
    if (!timer) { timer = setTimeout(flush, 3000); timer.unref?.(); }
  };
  const prune = (now) => {
    let changed = false;
    for (const [id, visit] of Object.entries(data.sessions)) {
      if (now - visit.last > IDLE_LIMIT) {
        data.recent.unshift({ start: visit.start, end: visit.last, seconds: Math.round(visit.seconds), source: visit.source, device: visit.device });
        delete data.sessions[id];
        changed = true;
      }
    }
    if (data.recent.length > RECENT) { data.recent.length = RECENT; changed = true; }
    return changed;
  };

  function beat({ id, source, device, resume }, now = Date.now()) {
    const changed = prune(now);
    const key = dayKey(now);
    const day = data.days[key] || (data.days[key] = emptyDay());
    const visit = data.sessions[id];
    if (visit && resume) { visit.last = now; save(); return; }
    if (visit) {
      const step = Math.min(now - visit.last, MAX_STEP);
      if (step < MIN_GAP) { if (changed) save(); return; }
      visit.last = now; visit.seconds += step / 1000; day.seconds += step / 1000;
      save(); return;
    }
    if (!data.since) data.since = now;
    data.sessions[id] = { start: now, last: now, seconds: 0, source, device };
    day.visits += 1;
    day.sources[source] = (day.sources[source] || 0) + 1;
    day.devices[device] = (day.devices[device] || 0) + 1;
    save();
  }

  function summary(now = Date.now()) {
    prune(now);
    const keys = Object.keys(data.days).sort();
    const days = Array.from({ length: 30 }, (_, index) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (29 - index));
      const key = dayKey(date.getTime());
      const day = data.days[key] || emptyDay();
      return { date: key, visits: day.visits, seconds: Math.round(day.seconds) };
    });
    const sum = (list) => list.reduce((acc, day) => { acc.visits += day.visits; acc.seconds += day.seconds; return acc; }, { visits: 0, seconds: 0 });
    const all = keys.reduce((acc, key) => { acc.visits += data.days[key].visits || 0; acc.seconds += data.days[key].seconds || 0; return acc; }, { visits: 0, seconds: 0 });
    const sources = {};
    const devices = {};
    for (const key of keys.slice(-30)) {
      const day = data.days[key];
      for (const [name, count] of Object.entries(day.sources || {})) sources[name] = (sources[name] || 0) + count;
      for (const [name, count] of Object.entries(day.devices || {})) devices[name] = (devices[name] || 0) + count;
    }
    const live = Object.values(data.sessions).map((visit) => ({ start: visit.start, end: visit.last, seconds: Math.round(visit.seconds), source: visit.source, device: visit.device, active: true }));
    const recent = [...live, ...data.recent].sort((a, b) => b.end - a.end).slice(0, 20);
    return { since: data.since, generatedAt: now, today: days[29], week: sum(days.slice(-7)), month: sum(days), all, sources, devices, recent, days };
  }

  return { beat, summary, flush };
}
