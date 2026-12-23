// מביא את הביקורות מגוגל (דרך SerpAPI) ושומר אותן ב-cohen-card/reviews.json.
// רץ לבד פעמיים ביום דרך .github/workflows/reviews.yml. המפתח נמצא רק ב-GitHub Secrets.
import { readFile, writeFile } from 'node:fs/promises';

const FILE = process.env.REVIEWS_FILE || new URL('../cohen-card/reviews.json', import.meta.url);
const API = process.env.SERPAPI_URL || 'https://serpapi.com/search.json';
const DATA_ID = '0x678d267f12c9559:0xce676e8f96891c52';
const KEY = process.env.SERPAPI_KEY;
if (!KEY) { console.error('חסר SERPAPI_KEY. מוסיפים אותו ב-Settings > Secrets and variables > Actions'); process.exit(1); }

async function page(token) {
  const q = new URLSearchParams({ engine: 'google_maps_reviews', data_id: DATA_ID, hl: 'iw', sort_by: 'newestFirst', api_key: KEY });
  if (token) q.set('next_page_token', token);
  const r = await fetch(`${API}?${q}`, { signal: AbortSignal.timeout(60_000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw new Error(`SerpAPI ${r.status}: ${d.error || 'שגיאה'}`);
  return d;
}
const clean = r => ({
  id: r.review_id || null, name: r.user?.name || 'לקוח', rating: r.rating || 5,
  photo: r.user?.thumbnail || null, date: r.iso_date || null, text: (r.extracted_snippet?.original || r.snippet || '').replace(/\s*\n\s*/g, ' ').trim(),
});

const old = JSON.parse(await readFile(FILE, 'utf8'));
const first = await page();
const got = (first.reviews || []).map(clean);
if (!got.length) throw new Error('לא התקבלו ביקורות, הקובץ הקיים נשאר כמו שהוא');

// ביום רגיל מספיקה בקשה אחת. מביאים את כל הביקורות כשיש חדשה, בפעם הראשונה, ופעם בשבוע.
const known = new Set(old.reviews.map(r => r.id));
const total = first.place_info?.reviews ?? old.count;
const full = !old.checked || new Date().getUTCDay() === 1 || total !== old.count || got.some(r => !known.has(r.id));
if (!full) { console.log('אין ביקורות חדשות'); process.exit(0); }

let token = first.serpapi_pagination?.next_page_token;
for (let i = 0; token && i < 15; i++) {
  const d = await page(token);
  got.push(...(d.reviews || []).map(clean));
  token = d.serpapi_pagination?.next_page_token;
}
const reviews = [...new Map(got.map(r => [r.id || r.name + r.text, r])).values()];
if (reviews.length < old.reviews.length / 2) throw new Error(`התקבלו רק ${reviews.length} ביקורות מתוך ${old.reviews.length}, לא שומר`);

reviews.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)); // מהחדשה לישנה

const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
await writeFile(FILE, JSON.stringify({
  checked: new Date().toISOString(),
  rating: first.place_info?.rating ?? Math.round(avg * 10) / 10,
  count: total ?? reviews.length, reviews,
}, null, 1) + '\n');
console.log(`נשמרו ${reviews.length} ביקורות`);
