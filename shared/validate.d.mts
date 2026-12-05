export const TIP_TOPICS: readonly ["Siembra", "Riego", "Luz y clima", "Suelo y sustrato", "Cuidados", "Cosecha"];
export const LEGAL_KEYS: readonly ["privacy", "cookies", "terms", "affiliation"];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeSite(site: any, defaults?: any): any;
export function validImage(value: unknown): boolean;
export function validateCrop(value: unknown): string;
export function validateTip(value: unknown): string;
export function validateLegalDoc(value: unknown): string;
export function validateSite(value: unknown): string;
