import { useEffect } from "react";
import { request } from "@/data/GardenContext";

function visitSource(): string {
  let host = "";
  try {
    const referrer = new URL(document.referrer);
    if (referrer.origin !== window.location.origin) host = referrer.hostname.replace(/^www\./, "");
  } catch { host = ""; }
  if (!host) return "Directo";
  if (host.endsWith("tiktok.com")) return "TikTok";
  if (host.endsWith("facebook.com") || host.endsWith("fb.com")) return "Facebook";
  if (host.endsWith("instagram.com")) return "Instagram";
  if (host.endsWith("whatsapp.com") || host.endsWith("wa.me")) return "WhatsApp";
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return "Google";
  return "Otra web";
}

function visitDevice(): string {
  const touch = navigator.maxTouchPoints > 0;
  if (touch && window.innerWidth < 820) return "Celular";
  if (touch && window.innerWidth < 1180) return "Tableta";
  return "Computadora";
}

/**
 * Conteo anónimo de visitas: un aviso al abrir la página y otro cada 20 segundos
 * mientras la pestaña está visible. El identificador es aleatorio y solo vive en
 * la memoria de esta pestaña: no hay cookies ni almacenamiento en el dispositivo.
 */
export default function VisitTracker({ active }: { active: boolean }) {
  useEffect(() => {
    if (!active) return;
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (typeof crypto?.randomUUID !== "function" || nav.globalPrivacyControl === true || nav.doNotTrack === "1") return;

    const payload = { id: crypto.randomUUID(), source: visitSource(), device: visitDevice() };
    let stopped = false;
    let hiddenAt = 0;
    const send = (resume = false) => {
      if (stopped) return;
      request("/api/stats/beat", "POST", { ...payload, resume }).catch(() => { stopped = true; });
    };
    const tick = () => { if (document.visibilityState === "visible") send(); };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        if (hiddenAt && Date.now() - hiddenAt > 2500) send(true);
      } else hiddenAt = Date.now();
    };

    tick();
    const timer = window.setInterval(tick, 20_000);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { stopped = true; clearInterval(timer); document.removeEventListener("visibilitychange", onVisibility); };
  }, [active]);

  return null;
}
