export const sade: (s: string) => string;
export const slug: (s: string) => string;
export const AD_DUZELTME: Array<{ kalip: RegExp; tr: string; en: string }>;
export function duzeltAd(ad: string): { tr: string; en: string } | null;
export interface SehirDugum { id: string; tr: string; en: string; x: number; y: number; ev?: boolean; komsular: string[] }
export function dugumleriBirlestir(id: string, list: Array<{ ad: string; x: number; y: number }>, eskiDugumler: SehirDugum[]): SehirDugum[];
