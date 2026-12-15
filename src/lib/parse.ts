/*
 * Turns a plain-language audience description into structured targeting.
 * Deterministic keyword matching — the result is always shown back to the
 * advertiser to confirm and edit, never used silently.
 */
import { AUDIENCES, CATEGORIES, MARKETS, REGION_KEYWORDS } from "./taxonomy";

export interface ParsedAudience {
  markets: string[];
  nearby: string[]; // suggested, not selected
  audiences: string[];
  category: string | null;
  ageRange: [number, number] | null;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (text: string, phrase: string) => new RegExp(`(^|[^a-z])${esc(phrase.toLowerCase())}([^a-z]|$)`).test(text);

export function parseAudience(raw: string): ParsedAudience {
  const text = raw.toLowerCase();
  const markets = new Set<string>();
  for (const m of MARKETS) {
    if ([m.name, ...(m.aliases ?? [])].some((p) => has(text, p))) markets.add(m.id);
  }
  for (const [region, words] of Object.entries(REGION_KEYWORDS)) {
    if (words.some((w) => has(text, w)) && ![...markets].some((id) => MARKETS.find((m) => m.id === id)?.region === region)) {
      MARKETS.filter((m) => m.region === region).forEach((m) => markets.add(m.id));
    }
  }
  const nearby: string[] = [];
  if (/(surrounding|nearby|neighboring|area|around)/.test(text) && markets.size) {
    const regions = new Set([...markets].map((id) => MARKETS.find((m) => m.id === id)!.region));
    for (const m of MARKETS) if (regions.has(m.region) && !markets.has(m.id)) nearby.push(m.id);
  }

  const audiences = AUDIENCES.filter((a) => a.keywords.some((k) => has(text, k))).map((a) => a.id);
  // "Men" also matches inside "women" phrases only when standalone; drop it if women matched and men keyword is absent standalone.
  const category = CATEGORIES.find((c) => c.keywords.some((k) => has(text, k)))?.id ?? null;

  const age = text.match(/(?:ages?|aged)\s*(\d{2})\s*(?:-|–|to)\s*(\d{2})/) ?? text.match(/(\d{2})\s*(?:-|–|to)\s*(\d{2})\s*(?:year|yr)/);
  const ageRange: [number, number] | null = age ? [Number(age[1]), Number(age[2])] : null;

  return { markets: [...markets], nearby, audiences, category, ageRange };
}
