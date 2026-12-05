import { LEGAL_KEYS, TIP_TOPICS } from "../../shared/validate.mjs";

export type CropCategory = "Hortalizas" | "Aromáticas";

export interface Crop {
  id: string;
  name: string;
  category: CropCategory;
  image: string;
  summary: string;
  light: string;
  water: string;
  pot: string;
  steps: string[];
  tip: string;
}

export type TipTopic = (typeof TIP_TOPICS)[number];

/** Un consejo breve publicado desde el panel de administración. La fotografía es opcional. */
export interface Tip {
  id: string;
  title: string;
  topic: TipTopic;
  body: string;
  image: string;
}

export type LegalKey = (typeof LEGAL_KEYS)[number];

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDoc {
  title: string;
  intro: string;
  sections: LegalSection[];
}

export interface SiteContent {
  title: string;
  subtitle: string;
  collectionIntro: string;
  tipsIntro: string;
  guideDescription: string;
  contactEmail: string;
  links: Record<"hotmart" | "whatsapp" | "instagram" | "tiktok" | "facebook", string>;
  crops: Crop[];
  tips: Tip[];
  legal: Record<LegalKey, LegalDoc>;
}

export interface Publication {
  revision: number;
  site: SiteContent;
}
