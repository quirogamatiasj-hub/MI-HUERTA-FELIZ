const allowedHosts = {
  hotmart: ["go.hotmart.com", "hotmart.com", "www.hotmart.com", "pay.hotmart.com"],
  whatsapp: ["chat.whatsapp.com", "wa.me", "www.whatsapp.com", "whatsapp.com"],
  instagram: ["instagram.com", "www.instagram.com"],
  tiktok: ["tiktok.com", "www.tiktok.com", "vm.tiktok.com"],
  facebook: ["facebook.com", "www.facebook.com", "m.facebook.com", "fb.me"],
};

const text = (value, max, min = 1) => typeof value === "string" && value.trim().length >= min && value.length <= max;
const isObject = (value) => !!value && typeof value === "object";
const email = (value) => typeof value === "string" && value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

/** Temas disponibles para los consejos publicados desde el panel. */
export const TIP_TOPICS = ["Siembra", "Riego", "Luz y clima", "Suelo y sustrato", "Cuidados", "Cosecha"];

/** Documentos legales editables desde el panel. */
export const LEGAL_KEYS = ["privacy", "cookies", "terms", "affiliation"];

export function validImage(value) {
  if (typeof value !== "string" || value.length > 2048) return false;
  if (/^\/images\/[\w-]+\.(webp|png|jpe?g)$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}

export function validateCrop(crop) {
  if (!crop || !text(crop.id, 80) || !/^[a-zA-Z0-9_-]+$/.test(crop.id)) return "La ficha necesita un identificador válido.";
  if (!text(crop.name, 70)) return "Escribe un nombre de cultivo de hasta 70 caracteres.";
  if (!["Hortalizas", "Aromáticas"].includes(crop.category)) return "Selecciona una categoría válida.";
  if (!validImage(crop.image)) return "Elige una fotografía o escribe una dirección HTTPS válida.";
  if (!text(crop.summary, 250)) return "Añade una descripción breve de hasta 250 caracteres.";
  if (![crop.light, crop.water, crop.pot].every((v) => text(v, 450))) return "Completa la luz, el riego y el recipiente (hasta 450 caracteres cada uno).";
  if (!Array.isArray(crop.steps) || !crop.steps.length || crop.steps.length > 12 || !crop.steps.every((s) => text(s, 650))) return "Añade de 1 a 12 pasos, de hasta 650 caracteres cada uno.";
  if (!text(crop.tip, 500, 0)) return "El consejo debe tener como máximo 500 caracteres.";
  return "";
}

export function validateTip(tip) {
  if (!tip || !text(tip.id, 80) || !/^[a-zA-Z0-9_-]+$/.test(tip.id)) return "El consejo necesita un identificador válido.";
  if (!text(tip.title, 90)) return "Escribe un título para el consejo, de hasta 90 caracteres.";
  if (!TIP_TOPICS.includes(tip.topic)) return "Selecciona un tema válido.";
  if (!text(tip.body, 1200)) return "Escribe el contenido del consejo, de hasta 1200 caracteres.";
  if (tip.image !== "" && !validImage(tip.image)) return "Elige una fotografía o escribe una dirección HTTPS válida.";
  return "";
}

export function validateLegalDoc(doc) {
  if (!isObject(doc) || !text(doc.title, 90) || !text(doc.intro, 600)) return "Cada texto legal necesita un título y un párrafo inicial.";
  if (!Array.isArray(doc.sections) || doc.sections.length > 20) return "Cada texto legal puede tener hasta 20 apartados.";
  for (const section of doc.sections) {
    if (!isObject(section) || !text(section.heading, 120) || !text(section.body, 1500)) return "Revisa los apartados: cada uno necesita un encabezado y un texto.";
  }
  return "";
}

/**
 * Completa los campos que podían faltar en publicaciones anteriores.
 * `defaults` aporta los textos iniciales cuando el sitio guardado no los tiene.
 */
export function normalizeSite(site, defaults = {}) {
  if (!isObject(site)) return site;
  const legal = {};
  for (const key of LEGAL_KEYS) legal[key] = isObject(site.legal?.[key]) ? site.legal[key] : defaults.legal?.[key];
  return {
    ...site,
    tipsIntro: typeof site.tipsIntro === "string" ? site.tipsIntro : "",
    tips: Array.isArray(site.tips) ? site.tips : [],
    contactEmail: typeof site.contactEmail === "string" ? site.contactEmail : defaults.contactEmail ?? "",
    legal,
  };
}

export function validateSite(input) {
  const site = normalizeSite(input);
  if (!site || !text(site.title, 110) || !text(site.subtitle, 250)) return "Completa el título y el subtítulo de la portada.";
  if (!text(site.collectionIntro, 220) || !text(site.guideDescription, 800)) return "Completa los textos de los cultivos y de la guía.";
  if (site.tipsIntro.length > 220) return "La introducción de los consejos debe tener como máximo 220 caracteres.";
  if (!email(site.contactEmail)) return "Añade un correo de contacto válido.";
  if (!site.links || typeof site.links !== "object") return "Revisa los enlaces del sitio.";
  for (const [network, hosts] of Object.entries(allowedHosts)) {
    const value = site.links[network];
    if (value === "" && network !== "hotmart") continue;
    try {
      const url = new URL(value);
      if (!text(value, 2048) || url.protocol !== "https:" || url.username || url.password || url.port || !hosts.includes(url.hostname)) throw new Error();
    } catch { return `El enlace de ${network} debe ser una dirección HTTPS de esa plataforma.`; }
  }
  if (!Array.isArray(site.crops) || site.crops.length > 60) return "Puedes publicar hasta 60 fichas de cultivo.";
  const cropIds = new Set();
  for (const crop of site.crops) {
    const error = validateCrop(crop);
    if (error) return error;
    if (cropIds.has(crop.id)) return "Hay fichas de cultivo duplicadas.";
    cropIds.add(crop.id);
  }
  if (site.tips.length > 60) return "Puedes publicar hasta 60 consejos.";
  const tipIds = new Set();
  for (const tip of site.tips) {
    const error = validateTip(tip);
    if (error) return error;
    if (tipIds.has(tip.id)) return "Hay consejos duplicados.";
    tipIds.add(tip.id);
  }
  for (const key of LEGAL_KEYS) {
    const error = validateLegalDoc(site.legal[key]);
    if (error) return error;
  }
  return "";
}
