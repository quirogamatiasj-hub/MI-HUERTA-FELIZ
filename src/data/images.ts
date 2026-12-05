import albahaca from "../assets/images/albahaca.webp";
import cosecha from "../assets/images/cosecha.webp";
import cosechaHojas from "../assets/images/cosecha-hojas.webp";
import hierbas from "../assets/images/hierbas.webp";
import hojas from "../assets/images/hojas.webp";
import hero from "../assets/images/huerta.webp";
import heroMobile from "../assets/images/huerta-movil.webp";
import lechuga from "../assets/images/lechuga.webp";
import plantar from "../assets/images/plantar.webp";
import regar from "../assets/images/regar.webp";
import sembrar from "../assets/images/sembrar.webp";
import tierra from "../assets/images/tierra.webp";
import tomates from "../assets/images/tomates.webp";
import ventana from "../assets/images/ventana.webp";

/** Direcciones listas para usar en <img src>: cada fotografía viaja dentro del propio archivo. */
export const PICTURES = { hero, heroMobile, tomates, lechuga, albahaca, plantar, hierbas, cosecha, regar, sembrar, tierra, cosechaHojas, hojas, ventana };

/**
 * Rutas estables: el contenido publicado las guarda tal cual y la web las
 * resuelve a la fotografía empaquetada. Así la página funciona igual en
 * cualquier alojamiento, sin depender de rutas externas.
 */
export const IMAGES = {
  hero: "/images/huerta.webp",
  heroMobile: "/images/huerta-movil.webp",
  tomates: "/images/tomates.webp",
  lechuga: "/images/lechuga.webp",
  albahaca: "/images/albahaca.webp",
  plantar: "/images/plantar.webp",
  hierbas: "/images/hierbas.webp",
  cosecha: "/images/cosecha.webp",
  regar: "/images/regar.webp",
  sembrar: "/images/sembrar.webp",
  tierra: "/images/tierra.webp",
  cosechaHojas: "/images/cosecha-hojas.webp",
  hojas: "/images/hojas.webp",
  ventana: "/images/ventana.webp",
} as const;

const bundled: Record<string, string> = {
  [IMAGES.hero]: PICTURES.hero,
  [IMAGES.heroMobile]: PICTURES.heroMobile,
  [IMAGES.tomates]: PICTURES.tomates,
  [IMAGES.lechuga]: PICTURES.lechuga,
  [IMAGES.albahaca]: PICTURES.albahaca,
  [IMAGES.plantar]: PICTURES.plantar,
  [IMAGES.hierbas]: PICTURES.hierbas,
  [IMAGES.cosecha]: PICTURES.cosecha,
  [IMAGES.regar]: PICTURES.regar,
  [IMAGES.sembrar]: PICTURES.sembrar,
  [IMAGES.tierra]: PICTURES.tierra,
  [IMAGES.cosechaHojas]: PICTURES.cosechaHojas,
  [IMAGES.hojas]: PICTURES.hojas,
  [IMAGES.ventana]: PICTURES.ventana,
};

/** Fotografías que el panel ofrece al crear una ficha de cultivo o un consejo. */
export const PHOTO_LIBRARY = [
  { path: IMAGES.tomates, label: "Tomates" },
  { path: IMAGES.lechuga, label: "Lechugas" },
  { path: IMAGES.albahaca, label: "Albahaca" },
  { path: IMAGES.regar, label: "Riego" },
  { path: IMAGES.sembrar, label: "Siembra" },
  { path: IMAGES.tierra, label: "Tierra" },
  { path: IMAGES.cosechaHojas, label: "Cosecha" },
  { path: IMAGES.hojas, label: "Hojas" },
  { path: IMAGES.ventana, label: "Ventana" },
  { path: IMAGES.hero, label: "Huerta" },
];

/** Devuelve la imagen empaquetada para una ruta conocida; si no, el enlace tal cual. */
export function resolveImage(path: string): string {
  return bundled[path] ?? path;
}
