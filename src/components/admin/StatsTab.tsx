import { useEffect, useState, type CSSProperties } from "react";
import { ApiError, request } from "@/data/GardenContext";
import { Shield } from "../Icons";

type Day = { date: string; visits: number; seconds: number };
type Visit = { start: number; end: number; seconds: number; source: string; device: string; active?: boolean };
type Stats = {
  since: number | null; generatedAt: number; today: Day; week: { visits: number; seconds: number };
  month: { visits: number; seconds: number }; all: { visits: number; seconds: number };
  sources: Record<string, number>; devices: Record<string, number>; recent: Visit[]; days: Day[];
};
type State = { status: "locked" } | { status: "loading" } | { status: "error"; message: string } | { status: "ready"; stats: Stats };

function duration(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total} s`;
  const minutes = Math.floor(total / 60);
  if (minutes < 60) return `${minutes} min ${String(total % 60).padStart(2, "0")} s`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}
const average = (totals: { visits: number; seconds: number }) => (totals.visits ? duration(totals.seconds / totals.visits) : "—");
function ago(timestamp: number, now: number) {
  const diff = Math.max(0, now - timestamp);
  if (diff < 60_000) return "hace un momento";
  if (diff < 3_600_000) return `hace ${Math.floor(diff / 60_000)} min`;
  if (diff < 86_400_000) return `hace ${Math.floor(diff / 3_600_000)} h`;
  return new Date(timestamp).toLocaleDateString("es", { day: "numeric", month: "short" });
}
const dayNumber = (date: string) => Number(date.slice(-2));

function Breakdown({ title, data, total }: { title: string; data: Record<string, number>; total: number }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]);
  return (
    <div className="stat-block">
      <h3>{title}</h3>
      <p>Últimos 30 días</p>
      {rows.length === 0 && <p className="stat-empty">Sin datos todavía.</p>}
      {rows.map(([name, count]) => (
        <div className="stat-row" key={name}>
          <span>{name}</span>
          <span className="stat-track"><span className="stat-fill" style={{ width: `${total ? Math.round((count / total) * 100) : 0}%` }} /></span>
          <span>{count}</span>
        </div>
      ))}
    </div>
  );
}

function StatsView({ stats }: { stats: Stats }) {
  const days = stats.days.slice(-14);
  const max = Math.max(1, ...days.map((day) => day.visits));
  const now = Date.now();
  return (
    <>
      <div className="stat-kpis">
        <div className="stat-kpi"><span>Visitas hoy</span><strong>{stats.today.visits}</strong><small>{stats.today.visits ? `media ${average(stats.today)}` : "todavía ninguna"}</small></div>
        <div className="stat-kpi"><span>Últimos 7 días</span><strong>{stats.week.visits}</strong><small>media {average(stats.week)}</small></div>
        <div className="stat-kpi"><span>Tiempo medio por visita</span><strong>{average(stats.month)}</strong><small>últimos 30 días</small></div>
        <div className="stat-kpi"><span>Total de visitas</span><strong>{stats.all.visits}</strong><small>{stats.since ? `desde el ${new Date(stats.since).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}` : "sin visitas"}</small></div>
      </div>

      <div className="stat-block">
        <h3>Visitas de los últimos 14 días</h3>
        <p>Cada barra es un día; la más oscura es hoy.</p>
        <div className="stat-chart" role="img" aria-label={`Visitas por día del ${days[0].date} al ${days[days.length - 1].date}`}>
          {days.map((day, index) => (
            <div key={day.date} className={index === days.length - 1 ? "stat-col is-today" : "stat-col"} title={`${day.date}: ${day.visits} visitas`} style={{ "--i": index, "--h": day.visits ? Math.max(0.04, day.visits / max) : 0.03 } as CSSProperties}>
              <span className="stat-value">{day.visits || ""}</span>
              <span className="stat-bar" />
              <span className="stat-day">{dayNumber(day.date)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="stat-pair">
        <Breakdown title="¿De dónde llegan?" data={stats.sources} total={stats.month.visits} />
        <Breakdown title="¿Con qué dispositivo?" data={stats.devices} total={stats.month.visits} />
      </div>

      <div className="stat-block">
        <h3>Últimas visitas</h3>
        <p>Cuándo llegaron, desde dónde y cuánto tiempo permanecieron.</p>
        {stats.recent.length === 0 ? (
          <p className="stat-empty">Todavía no hay visitas registradas. El contador empieza en cuanto alguien abra la página.</p>
        ) : (
          <ul className="stat-recent">
            {stats.recent.map((visit, index) => (
              <li key={`${visit.start}-${index}`}>
                <span className={visit.active ? "stat-dot is-live" : "stat-dot"} aria-hidden="true" />
                <span>{ago(visit.end, now)}</span>
                <span>{visit.device}</span>
                <span>{visit.source}</span>
                <strong className={visit.active ? "is-live-text" : undefined}>{visit.active ? "En línea ahora" : duration(visit.seconds)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="stats-note"><Shield /><span>Conteo anónimo: cada vez que se abre la página cuenta como una visita y el tiempo se suma solo mientras la pestaña está visible. No se guardan direcciones IP ni datos personales. Tus propias visitas también cuentan.</span></p>
    </>
  );
}

export default function StatsTab({ authenticated, onLogin }: { authenticated: boolean; onLogin: () => void }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    if (!authenticated) { setState({ status: "locked" }); return; }
    let alive = true;
    setState((current) => (current.status === "ready" ? current : { status: "loading" }));
    const load = () => request<Stats>("/api/stats")
      .then((stats) => { if (alive) setState({ status: "ready", stats }); })
      .catch((error: unknown) => {
        if (!alive) return;
        setState({ status: "error", message: error instanceof ApiError && error.status === 401 ? "Tu sesión ha caducado. Vuelve a acceder para ver las estadísticas." : (error as Error).message });
      });
    void load();
    const timer = window.setInterval(load, 60_000);
    return () => { alive = false; clearInterval(timer); };
  }, [authenticated]);

  return (
    <>
      <div className="editor-section-head">
        <p className="section-label">Quién visita tu página</p>
        <h2 id="editor-section-title">Visitas y tiempo de lectura</h2>
        <p>Saber de dónde llega la gente y cuánto tiempo se queda te ayuda a decidir qué publicar.</p>
      </div>
      {state.status === "locked" && (
        <div className="stats-locked">
          <p>Las estadísticas solo se muestran al propietario. Accede con tu contraseña para verlas.</p>
          <button type="button" className="garden-btn primary" onClick={onLogin}><span>Acceder</span></button>
        </div>
      )}
      {state.status === "loading" && <p className="editor-help" role="status">Cargando estadísticas…</p>}
      {state.status === "error" && <p className="form-error" role="alert">{state.message}</p>}
      {state.status === "ready" && <StatsView stats={state.stats} />}
    </>
  );
}
