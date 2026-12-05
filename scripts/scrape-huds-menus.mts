/**
 * Scrapes the real HUDS dining hall menus from FoodPro into data/huds-menus.json.
 *
 *   npm run scrape-menus                          # every date FoodPro currently has
 *   npm run scrape-menus -- 2026-12-01 2026-12-07 # just this range
 *
 * Read-only: this never touches Supabase. Review the JSON, then run
 * `npm run import-menus` to upload it.
 *
 * FoodPro only keeps a rolling window (roughly 10 days back to 2 weeks ahead),
 * so with no range given we scan from 14 days ago to 28 days ahead and keep
 * whichever days actually have a menu. Run it again every few days to pick up
 * new future menus.
 *
 * Requests are spaced out (REQUEST_DELAY_MS) to be polite to HUDS. Item detail
 * pages are cached in .huds-cache/ so re-runs only fetch items not seen before.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { FOOD_CATEGORIES, type FoodCategory, type Meal } from "../lib/types";

const BASE = "https://www.foodpro.huds.harvard.edu/foodpro";
const LOCATION = "locationNum=30&locationName=Dining+Hall";
const MEAL_PAGES = ["Breakfast", "Lunch", "Dinner"] as const;
const REQUEST_DELAY_MS = 1000;
const CACHE_DIR = new URL("../.huds-cache/", import.meta.url);
const OUT_FILE = new URL("../data/huds-menus.json", import.meta.url);

// ---------- output shapes (match the Supabase columns) ----------

type FoodRow = {
  id: string;
  name: string;
  meals: Meal[];
  category: FoodCategory;
  serving_size: string;
  dietary_labels: string[];
  ingredients: string[];
  allergens: string[];
  nutrition: Record<string, number>;
};

type MenuEntryRow = {
  date: string; // YYYY-MM-DD
  meal: Meal;
  food_id: string;
  category: FoodCategory;
};

// ---------- small helpers ----------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function decode(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html: string): string {
  return decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " "));
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toFoodProDate(d: Date): string {
  return encodeURIComponent(`${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`);
}

function parseIsoDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  if (!y || !m || !d) throw new Error(`Bad date "${s}" (use YYYY-MM-DD)`);
  return new Date(y, m - 1, d);
}

async function get(url: string): Promise<string> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "HUDS-menu-prototype (student project)" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === 3) throw err;
      await sleep(REQUEST_DELAY_MS * attempt * 2);
    }
  }
  throw new Error("unreachable");
}

// ---------- mapping HUDS names onto the app's types ----------

/** HUDS section headings -> FOOD_CATEGORIES (see the comment in lib/types.ts). */
const CATEGORY_ALIASES: Record<string, FoodCategory> = {
  "today's soup": "Soups",
  "veg,vegan": "Vegetarian & Vegan",
  "sand/ deli": "Sandwiches & Deli",
  "bagel": "Bagels",
  "starch and potatoes": "Starches & Potatoes",
  "chili bar/stew": "Chili & Stew Bar",
  "brunch": "Entrees",
};

function toCategory(raw: string): FoodCategory {
  const key = raw.toLowerCase().trim();
  if (CATEGORY_ALIASES[key]) return CATEGORY_ALIASES[key];
  // Match FOOD_CATEGORIES case-insensitively ("Plant protein" -> "Plant Protein").
  const match = FOOD_CATEGORIES.find((c) => c.toLowerCase() === key);
  if (match) return match;
  console.warn(`  (unknown HUDS section "${raw}", filed under Other)`);
  return "Other";
}

const DIETARY_ICONS: Record<string, string> = { vgn: "Vegan", veg: "Vegetarian", hal: "Halal" };

/** HUDS allergen words -> the app's Allergen type. Unknown ones (e.g. "Gluten") are dropped. */
const ALLERGEN_MAP: Record<string, string> = {
  milk: "Milk",
  eggs: "Eggs",
  egg: "Eggs",
  fish: "Fish",
  shellfish: "Shellfish",
  "tree nuts": "Tree Nuts",
  peanuts: "Peanuts",
  wheat: "Wheat",
  soybeans: "Soy",
  soy: "Soy",
  sesame: "Sesame",
};

// ---------- page parsers ----------

type ListedItem = { recNum: string; name: string; category: FoodCategory; portion: string; labels: string[] };

/** One meal's "long menu" page: section headings, item names, portions, dietary icons. */
function parseMealPage(html: string): ListedItem[] {
  const items: ListedItem[] = [];
  const unknownIcons = new Set<string>();
  // Walk the page in order, so each item picks up the most recent section heading.
  const token = /longmenucolmenucat'>([\s\S]*?)<\/div>|RecNumAndPort=([^'"&]+)['"][^>]*>([\s\S]*?)<\/a>/g;
  let category: FoodCategory = "Other";
  let m: RegExpExecArray | null;
  const positions: { idx: number; item: ListedItem }[] = [];
  while ((m = token.exec(html))) {
    if (m[1] !== undefined) {
      category = toCategory(decode(m[1]).replace(/^-+|-+$/g, "").trim());
    } else {
      const item: ListedItem = {
        recNum: decode(m[2]),
        name: decode(m[3]),
        category,
        portion: "",
        labels: [],
      };
      items.push(item);
      positions.push({ idx: token.lastIndex, item });
    }
  }
  // Icons and portion sit between an item's link and the next item's link.
  positions.forEach(({ idx, item }, i) => {
    const end = positions[i + 1]?.idx ?? html.length;
    const chunk = html.slice(idx, end);
    for (const icon of chunk.matchAll(/LegendImages\/([a-zA-Z0-9_]+)\.gif/g)) {
      const label = DIETARY_ICONS[icon[1].toLowerCase()];
      if (label) item.labels.push(label);
      else unknownIcons.add(icon[1]);
    }
    const portion = chunk.match(/longmenucolportions">([\s\S]*?)<\/div>/);
    item.portion = portion ? decode(portion[1]) : "";
  });
  for (const icon of unknownIcons) console.warn(`  (unknown dietary icon "${icon}", ignored)`);
  return items;
}

/** Split a comma list, ignoring commas inside (...) or [...]. */
function splitTopLevel(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.replace(/[.\s]+$/, "").trim()).filter(Boolean);
}

function num(text: string, re: RegExp): number {
  const m = text.match(re);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  return Number.isFinite(n) ? n : 0;
}

/** One item's nutrition label page. */
function parseDetailPage(html: string) {
  const text = stripTags(html);
  const nutrition = {
    calories: num(text, /Calories per serving\s+([\d.]+)/i),
    totalFat: num(text, /Total Fat\s+([\d.]+)\s*g/i),
    saturatedFat: num(text, /Saturated Fat\s+([\d.]+)\s*g/i),
    transFat: num(text, /Trans Fat\s+([\d.]+)\s*g/i),
    cholesterol: num(text, /Cholesterol\s+([\d.]+)\s*mg/i),
    sodium: num(text, /Sodium\s+([\d.]+)\s*mg/i),
    totalCarbohydrate: num(text, /Total Carbohydrate\.?\s+([\d.]+)\s*g/i),
    dietaryFiber: num(text, /Dietary Fiber\s+([\d.]+)\s*g/i),
    totalSugars: num(text, /Total Sugars\s+([\d.]+)\s*g/i),
    addedSugars: num(text, /Includes\s+([\d.]+)\s*g\s+Added Sugars/i),
    protein: num(text, /Protein\s+([\d.]+)\s*g/i),
    vitaminD: num(text, /Vitamin D\s+([\d.]+)\s*mcg/i),
    calcium: num(text, /Calcium\s+([\d.]+)\s*mg/i),
    iron: num(text, /Iron\s+([\d.]+)\s*mg/i),
    potassium: num(text, /Potassium\s+([\d.]+)\s*mg/i),
  };
  const ing = html.match(/labelingredientsvalue">([\s\S]*?)<\/span>/);
  const all = html.match(/labelallergensvalue">([\s\S]*?)<\/span>/);
  const ingredients = ing ? splitTopLevel(stripTags(ing[1])) : [];
  const allergens = all
    ? [...new Set(splitTopLevel(stripTags(all[1])).map((a) => ALLERGEN_MAP[a.toLowerCase()]).filter(Boolean))]
    : [];
  const hasLabel = /Calories per serving/i.test(text);
  return { nutrition, ingredients, allergens, hasLabel };
}

// ---------- main ----------

const args = process.argv.slice(2);
const today = new Date();
today.setHours(0, 0, 0, 0);
const start = args[0] ? parseIsoDate(args[0]) : new Date(today.getTime() - 14 * 86400000);
const end = args[1] ? parseIsoDate(args[1]) : args[0] ? start : new Date(today.getTime() + 28 * 86400000);

if (!existsSync(CACHE_DIR)) mkdirSync(CACHE_DIR, { recursive: true });

const entries: MenuEntryRow[] = [];
const recNumsByFood = new Map<string, { recNum: string; dateParam: string; item: ListedItem }>();
const mealsByFood = new Map<string, Set<Meal>>();
const daysWithMenus: string[] = [];

console.log(`Scanning ${toIso(start)} to ${toIso(end)}...`);
for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
  const iso = toIso(d);
  const dateParam = toFoodProDate(d);
  let dayCount = 0;
  for (const meal of MEAL_PAGES) {
    const url = `${BASE}/longmenucopy.aspx?sName=HARVARD+UNIVERSITY+DINING+SERVICES&${LOCATION}&naFlag=1&WeeksMenus=This+Week%27s+Menus&dtdate=${dateParam}&mealName=${meal}+Menu`;
    const html = await get(url);
    await sleep(REQUEST_DELAY_MS);
    const items = parseMealPage(html);
    const seenToday = new Set<string>();
    for (const item of items) {
      const id = slugify(item.name);
      if (!id || seenToday.has(id)) continue;
      seenToday.add(id);
      entries.push({ date: iso, meal, food_id: id, category: item.category });
      if (!recNumsByFood.has(id)) recNumsByFood.set(id, { recNum: item.recNum, dateParam, item });
      const meals = mealsByFood.get(id) ?? new Set<Meal>();
      meals.add(meal);
      mealsByFood.set(id, meals);
    }
    dayCount += seenToday.size;
  }
  if (dayCount > 0) daysWithMenus.push(iso);
  console.log(`  ${iso}: ${dayCount ? `${dayCount} items` : "no menu"}`);
}

console.log(`\nFetching nutrition for ${recNumsByFood.size} unique items (cached ones are skipped)...`);
const foods: FoodRow[] = [];
let fetched = 0;
let missingLabels = 0;
for (const [id, { recNum, dateParam, item }] of recNumsByFood) {
  // Windows doesn't allow "*" in file names, and HUDS ids look like "089002*2".
  const cacheFile = new URL(`${recNum.replace(/[^a-zA-Z0-9]/g, "_")}.html`, CACHE_DIR);
  let html: string;
  if (existsSync(cacheFile)) {
    html = readFileSync(cacheFile, "utf8");
  } else {
    html = await get(`${BASE}/menudetail.aspx?${LOCATION}&dtdate=${dateParam}&RecNumAndPort=${encodeURIComponent(recNum)}`);
    writeFileSync(cacheFile, html);
    await sleep(REQUEST_DELAY_MS);
    fetched++;
    if (fetched % 25 === 0) console.log(`  ${fetched} fetched...`);
  }
  const detail = parseDetailPage(html);
  if (!detail.hasLabel) missingLabels++;

  const meals: Meal[] = [...(mealsByFood.get(id) ?? [])];
  // The app also lists these sections as their own tabs (see the Meal type).
  if (item.category === "Salad Bar") meals.push("Salad Bar");
  if (item.category === "Desserts" || item.category === "Fresh Fruit") meals.push("Desserts & Daily Offerings");

  foods.push({
    id,
    name: item.name,
    meals,
    category: item.category,
    serving_size: item.portion || "1 serving",
    dietary_labels: [...new Set(item.labels)],
    ingredients: detail.ingredients,
    allergens: detail.allergens,
    nutrition: detail.nutrition,
  });
}

writeFileSync(
  OUT_FILE,
  JSON.stringify({ scrapedAt: new Date().toISOString(), days: daysWithMenus, foods, entries }, null, 2) + "\n",
);
console.log(
  `\nDone. ${daysWithMenus.length} days with menus (${daysWithMenus[0] ?? "-"} to ${daysWithMenus.at(-1) ?? "-"}), ` +
    `${foods.length} foods, ${entries.length} menu entries.`,
);
if (missingLabels) console.log(`${missingLabels} items had no nutrition label; their nutrition is all zeros.`);
console.log("Wrote data/huds-menus.json. Nothing was uploaded to Supabase.");
