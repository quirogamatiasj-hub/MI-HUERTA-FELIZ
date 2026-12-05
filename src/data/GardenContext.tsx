import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import initial from "./huerta.json";
import type { Publication, SiteContent } from "./types";
import { normalizeSite, validateSite } from "../../shared/validate.mjs";

export const INITIAL_SITE = initial as SiteContent;
export const DRAFT_KEY = "mihuertita.editor.borrador.v2";
export const LEGACY_DRAFT_KEY = "mihuertita.editor.borrador.v1";

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function request<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method, credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(12000),
      headers: method === "GET" ? { Accept: "application/json" } : { "Content-Type": "application/json", "X-Huertita-Editor": "1" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch { throw new ApiError("No hay conexión con el servidor. Tu borrador sigue en este dispositivo.", 0); }
  if (!res.headers.get("content-type")?.includes("application/json")) throw new ApiError("El servidor de publicación no está conectado. Puedes editar y previsualizar tu borrador.", 503);
  const data = await res.json();
  if (!res.ok) throw new ApiError(data.error || "No se pudo completar la solicitud.", res.status);
  return data as T;
}

type Garden = {
  site: SiteContent; live: Publication; ready: boolean; online: boolean; previewing: boolean;
  preview: (site: SiteContent | null) => void; accept: (publication: Publication) => void;
  reload: () => Promise<Publication>;
};
const Context = createContext<Garden | null>(null);

export function GardenProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<Publication>({ revision: 0, site: INITIAL_SITE });
  const [previewSite, preview] = useState<SiteContent | null>(null);
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(false);
  const reload = useCallback(async () => {
    try {
      const data = await request<Publication>("/api/content");
      const site = normalizeSite(data.site, INITIAL_SITE) as SiteContent;
      if (!Number.isSafeInteger(data.revision) || validateSite(site)) throw new Error("El contenido publicado no es válido.");
      const next = { revision: data.revision, site };
      setLive(next); setOnline(true); return next;
    } catch (error) { setOnline(false); throw error; }
    finally { setReady(true); }
  }, []);
  useEffect(() => {
    const sync = () => { void reload().catch(() => {}); };
    sync(); window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, [reload]);
  return <Context.Provider value={{ live, site: previewSite || live.site, preview, ready, online, previewing: !!previewSite, accept: setLive, reload }}>{children}</Context.Provider>;
}

export function useGarden() {
  const value = useContext(Context);
  if (!value) throw new Error("GardenProvider es necesario.");
  return value;
}

export function useSiteLinks() {
  const { site: { links } } = useGarden();
  const socials = (["instagram", "tiktok", "facebook"] as const).map((network) => ({
    network, href: links[network], name: { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" }[network],
  })).filter((v) => v.href);
  return { ...links, socials };
}
