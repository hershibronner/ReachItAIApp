import type { Objective, Focus, ChannelPref } from "./types";

export interface Region {
  id: string;
  name: string;
}
export interface Market {
  id: string;
  name: string;
  region: string;
  aliases?: string[];
}

export const REGIONS: Region[] = [
  { id: "rockland", name: "Rockland County, NY" },
  { id: "orange", name: "Orange County, NY" },
  { id: "brooklyn", name: "Brooklyn, NY" },
  { id: "ocean", name: "Ocean County, NJ" },
  { id: "nassau", name: "Five Towns & Rockaways" },
];

export const MARKETS: Market[] = [
  { id: "monsey", name: "Monsey", region: "rockland" },
  { id: "airmont", name: "Airmont", region: "rockland" },
  { id: "spring-valley", name: "Spring Valley", region: "rockland" },
  { id: "pomona", name: "Pomona", region: "rockland" },
  { id: "new-square", name: "New Square", region: "rockland", aliases: ["new sq"] },
  { id: "wesley-hills", name: "Wesley Hills", region: "rockland" },
  { id: "chestnut-ridge", name: "Chestnut Ridge", region: "rockland" },
  { id: "suffern", name: "Suffern", region: "rockland" },
  { id: "new-city", name: "New City", region: "rockland" },
  { id: "nanuet", name: "Nanuet", region: "rockland" },
  { id: "kiryas-joel", name: "Kiryas Joel", region: "orange", aliases: ["kj", "palm tree"] },
  { id: "monroe", name: "Monroe", region: "orange" },
  { id: "borough-park", name: "Borough Park", region: "brooklyn", aliases: ["boro park", "bp"] },
  { id: "williamsburg", name: "Williamsburg", region: "brooklyn" },
  { id: "flatbush", name: "Flatbush", region: "brooklyn", aliases: ["midwood"] },
  { id: "crown-heights", name: "Crown Heights", region: "brooklyn" },
  { id: "lakewood", name: "Lakewood", region: "ocean" },
  { id: "jackson", name: "Jackson", region: "ocean" },
  { id: "toms-river", name: "Toms River", region: "ocean" },
  { id: "five-towns", name: "Five Towns", region: "nassau", aliases: ["lawrence", "cedarhurst", "woodmere"] },
  { id: "far-rockaway", name: "Far Rockaway", region: "nassau" },
];

export const REGION_KEYWORDS: Record<string, string[]> = {
  rockland: ["rockland", "rockland county"],
  orange: ["orange county"],
  brooklyn: ["brooklyn"],
  ocean: ["ocean county"],
  nassau: ["nassau", "five towns"],
};

export const AUDIENCES: { id: string; name: string; keywords: string[] }[] = [
  { id: "orthodox-jewish", name: "Orthodox Jewish community", keywords: ["orthodox", "frum", "jewish", "heimish", "yeshivish", "torah"] },
  { id: "hasidic", name: "Chassidic community", keywords: ["chassidic", "hasidic", "chasidish", "chassidish", "hasidim"] },
  { id: "families", name: "Families", keywords: ["family", "families", "household", "households"] },
  { id: "parents", name: "Parents of young children", keywords: ["parent", "parents", "moms", "mothers", "kids", "children"] },
  { id: "homeowners", name: "Homeowners", keywords: ["homeowner", "homeowners", "home owners", "own their home", "own homes"] },
  { id: "young-couples", name: "Young couples", keywords: ["young couple", "newlywed", "newlyweds", "young marrieds"] },
  { id: "women", name: "Women", keywords: ["women", "woman", "ladies"] },
  { id: "men", name: "Men", keywords: ["men", "man"] },
  { id: "seniors", name: "Seniors (65+)", keywords: ["senior", "seniors", "retiree", "retirees", "elderly"] },
  { id: "business-owners", name: "Business owners", keywords: ["business owner", "business owners", "entrepreneur", "b2b", "companies"] },
  { id: "professionals", name: "Working professionals", keywords: ["professional", "professionals", "commuter", "commuters"] },
  { id: "affluent", name: "Higher-income households", keywords: ["affluent", "high income", "high-income", "wealthy", "luxury"] },
  { id: "general-community", name: "General local community", keywords: ["everyone", "general public", "local residents", "residents", "community"] },
];

export const CATEGORIES: { id: string; name: string; suggestedAudiences: string[]; keywords: string[] }[] = [
  { id: "home-improvement", name: "Home improvement & contracting", suggestedAudiences: ["homeowners", "families"], keywords: ["renovation", "contractor", "kitchen", "roof", "home improvement", "plumbing", "hvac", "remodel"] },
  { id: "real-estate", name: "Real estate & mortgage", suggestedAudiences: ["homeowners", "young-couples", "affluent"], keywords: ["real estate", "realtor", "mortgage", "homes for sale", "buyers", "first home", "buy a home", "buy their first home", "home buyers", "homebuyers", "buy a house"] },
  { id: "food", name: "Restaurant, catering & food", suggestedAudiences: ["families", "general-community"], keywords: ["restaurant", "catering", "bakery", "pizza", "food", "takeout"] },
  { id: "retail", name: "Retail & clothing", suggestedAudiences: ["families", "women"], keywords: ["store", "clothing", "boutique", "shop", "retail", "furniture"] },
  { id: "health", name: "Health & medical", suggestedAudiences: ["families", "seniors", "parents"], keywords: ["doctor", "dental", "dentist", "clinic", "medical", "health", "pediatric", "therapy"] },
  { id: "education", name: "Education & tutoring", suggestedAudiences: ["parents", "families"], keywords: ["school", "tutoring", "camp", "classes", "education"] },
  { id: "financial", name: "Financial, insurance & legal", suggestedAudiences: ["homeowners", "business-owners", "professionals"], keywords: ["insurance", "accountant", "tax", "lawyer", "financial", "cpa"] },
  { id: "events", name: "Events & simchas", suggestedAudiences: ["families", "young-couples", "women"], keywords: ["simcha", "wedding", "hall", "event", "photographer"] },
  { id: "automotive", name: "Automotive", suggestedAudiences: ["families", "professionals"], keywords: ["car", "auto", "dealership", "lease", "mechanic"] },
  { id: "travel", name: "Travel & vacations", suggestedAudiences: ["families", "affluent"], keywords: ["travel", "vacation", "pesach program", "tour", "hotel"] },
  { id: "b2b", name: "Business services", suggestedAudiences: ["business-owners", "professionals"], keywords: ["marketing", "printing", "it services", "office", "staffing"] },
  { id: "nonprofit", name: "Nonprofit & community", suggestedAudiences: ["general-community", "families"], keywords: ["charity", "organization", "tzedakah", "fundraiser", "nonprofit"] },
];

export const OBJECTIVES: { id: Objective; name: string; description: string; sizeExp: number; freqExp: number }[] = [
  { id: "awareness", name: "Build brand awareness", description: "Be seen and remembered. Favors larger ads.", sizeExp: 1.0, freqExp: 0.45 },
  { id: "leads", name: "Generate calls & leads", description: "Steady, repeated presence so people call when they need you.", sizeExp: 0.6, freqExp: 0.8 },
  { id: "event", name: "Promote an event or sale", description: "Concentrated exposure ahead of a date.", sizeExp: 0.7, freqExp: 0.85 },
  { id: "launch", name: "Launch or grand opening", description: "Make a strong first impression across the market.", sizeExp: 0.95, freqExp: 0.6 },
  { id: "promotion", name: "Seasonal promotion", description: "A balance of visibility and repetition.", sizeExp: 0.75, freqExp: 0.7 },
  { id: "hiring", name: "Recruit employees", description: "Frequent, efficient placements.", sizeExp: 0.4, freqExp: 0.85 },
];

export const FOCUS_OPTIONS: { id: Focus; name: string; description: string; maxPubs: number }[] = [
  { id: "focused", name: "Focused", description: "2–3 publications, more presence in each", maxPubs: 3 },
  { id: "balanced", name: "Balanced", description: "4–5 publications", maxPubs: 5 },
  { id: "broad", name: "Broad reach", description: "Up to 8 publications", maxPubs: 8 },
];

export const CHANNEL_OPTIONS: { id: ChannelPref; name: string }[] = [
  { id: "both", name: "Print & digital" },
  { id: "print", name: "Print only" },
  { id: "digital", name: "Digital only" },
];

export const marketById = (id: string) => MARKETS.find((m) => m.id === id);
export const regionById = (id: string) => REGIONS.find((r) => r.id === id);
export const audienceById = (id: string) => AUDIENCES.find((a) => a.id === id);
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const objectiveById = (id: string) => OBJECTIVES.find((o) => o.id === id)!;
export const focusById = (id: string) => FOCUS_OPTIONS.find((f) => f.id === id)!;

export const marketName = (id: string) => marketById(id)?.name ?? id;
export const audienceName = (id: string) => audienceById(id)?.name ?? id;
export const categoryName = (id: string) => categoryById(id)?.name ?? id;
