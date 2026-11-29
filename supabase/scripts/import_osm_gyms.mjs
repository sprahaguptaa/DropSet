// DropSet | Builds supabase/seed_osm_<metro>.sql from OpenStreetMap, one file per metro.
// Gyms come from Overpass (per city boundary, pinned to the state so "Austin" can't mean Austin, MN);
// Nominatim fills missing street addresses. OSM data is ODbL: storing it is allowed, and the app must
// show "© OpenStreetMap contributors".
//
// Run from the repo root (Node 18+, no packages), one or more metros from METROS below:
//   SUPABASE_URL=https://bcskupguftgwjcpkvnoo.supabase.co SUPABASE_KEY=<publishable key> node supabase/scripts/import_osm_gyms.mjs los_angeles miami
// The key is only used to read existing gyms (public catalog) so we skip duplicates and keep slugs unique.
// The Phoenix area was the first import (seed_osm_gyms.sql); its metro entry is kept for reference.

import { writeFileSync } from 'node:fs';

// Each area: [OSM boundary name, options]. city = how the app shows it; level = OSM admin_level(s).
const METROS = {
  phoenix: { state: 'AZ', areas: [['Phoenix'], ['Tempe'], ['Scottsdale']] },
  los_angeles: {
    state: 'CA',
    areas: [['Los Angeles'], ['Santa Monica'], ['West Hollywood'], ['Beverly Hills'], ['Culver City'], ['Pasadena'], ['Burbank']],
  },
  san_francisco: { state: 'CA', areas: [['San Francisco', { level: '5|6|7|8' }], ['Oakland']] },
  new_york: {
    state: 'NY',
    areas: [
      ['Manhattan', { level: '5|6|7|8', city: 'New York' }],
      ['Brooklyn', { level: '5|6|7|8' }],
      ['Queens', { level: '5|6|7|8' }],
      ['The Bronx', { level: '5|6|7|8', city: 'Bronx' }],
      ['Staten Island', { level: '5|6|7|8' }],
    ],
  },
  austin: { state: 'TX', areas: [['Austin']] },
  houston: { state: 'TX', areas: [['Houston']] },
  miami: { state: 'FL', areas: [['Miami'], ['Miami Beach'], ['Coral Gables']] },
};

const UA = 'DropSet-CIS440/1.0 (student project)';
const TODAY = new Date().toISOString().slice(0, 10);

// Not what a traveling lifter is looking for, or not sold to visitors.
const EXCLUDE = /yoga|pilates|barre|aerial|dance|jazzercise|boxing|kickbox|knockout|muay thai|mma|martial|gracie|jiu|defen[cs]e|cycle|cycling|spin|power\+flow|stretch|gymnast|gymnadtic|cheer|ninja|little gym|hotworx|solidcore|personal|exercise coach|^exercise room$|weight loss|sun devil fitness|our lady|shanti|sutra|ascension chamber|^air$|^vivre$|^how are you|hotel|resort|residen|apartment|condo|clubhouse|employee|staff|universit|college|church|senior|physical therapy|rehab|chiropract|massage|spa\b|fencing|karate|kenpo|krav maga|taekwondo|judo|wrestl|\bpole\b|incredipole|tennis|golf|basketball|children|\bkids\b|my gym\b|healthcare|^(?!.*(strength|gym|fitness|crossfit)).*nutrition|rv park|^building \d|private (gym|fitness)|gilruth|herbert wellness|gibbs recreation/i;
// Found by reading the 2026-11-29 big-city imports: studios that aren't gyms, campus and private clubs, outdoor bars.
const EXCLUDE_NAMES = /pilat|lagree|police athletic|john l\. cox|^slt$|gyrotonic|zumba|\bbar method|wundabar|physique 57|popphysique|piyo|down dog|exhale|hoop|tae kwon do|wushu|wing tsun|shotojuku|taoist|combat|fight club|fencer|baseball|sports bar|sim racing|pull ?up bar|outdoor gym|outdoor adventure|weight watchers|^ww studio|osteostrong|therapeutic|holistic|healthy steps|restorative|rhythmic|rikud|sadie|exotic image|gloveworx|nike running|high school|boys and girls|jonathan club|heimat|houstonian|centerpointe|amli |wooden center|usc village|lyons center|culley|kinross|recreation fitness center|oasis wellness|recreational sports center|jerabeck|fitzgerald gymnasium/i;
const EXCLUDE_SPORT = /yoga|pilates|boxing|kickboxing|martial|self_defense|cycling|gymnastics|personal_training/;

const STYLE_RULES = [
  ['climbing', /climb|boulder|rock gym/i],
  ['crossfit', /cross ?fit/i],
  ['olympic_weightlifting', /weightlifting|olympia/i],
  ['powerlifting', /barbell|strength|strong|power(?!\+)|muscle|iron|weights|plates|gains|lift/i],
  ['bodybuilding', /muscle|gains|bodybuild|physique/i],
  ['group_fitness', /orangetheory|f45|boot ?camp|\bbft\b|eat the frog|truhit|track club|burn |barry/i],
  ['functional_training', /performance|athlet|training|acceleration|exos|opex|d1 |f45|\bbft\b|method/i],
  ['general_fitness', /planet fitness|la fitness|e[oō]s fitness|vasa|youfit|anytime fitness|crunch|esporta|life ?time|mountainside|24 hour|gold'?s|fitness 1|athletic club|equinox|blink|ymca|retro fitness|chuze|harbor fitness/i],
  ['recovery_wellness', /recovery|life ?time/i],
];
// OSM entries that are a seeded gym under another name: fill the seed row instead of adding a duplicate.
const SAME_AS = { 'way/96326164': 'lifetime-north-scottsdale' }; // OSM calls it "Life Time" in Phoenix
const SPORT_STYLES = { climbing: 'climbing', crossfit: 'crossfit', weightlifting: 'olympic_weightlifting' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (v) => (v == null || v === '' ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const norm = (s) => s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const slugify = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const meters = (a, b) => {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

async function overpass(state, name, level = '8') {
  const query = `[out:json][timeout:120];
area["ISO3166-2"="US-${state}"]["admin_level"="4"]->.s;
rel(area.s)["boundary"="administrative"]["admin_level"~"^(${level})$"]["name"="${name}"];
map_to_area->.a;
( nwr["leisure"="fitness_centre"](area.a);
  nwr["sport"~"climbing|crossfit|weightlifting|fitness"]["leisure"~"sports_centre|sports_hall"](area.a); );
out tags center;`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST', headers: { 'User-Agent': UA }, body: new URLSearchParams({ data: query }),
    }).catch(() => null);
    if (res?.ok) return (await res.json()).elements;
    if (attempt === 6) throw new Error(`Overpass ${name}: ${res?.status ?? 'network error'}`);
    await sleep(15000 * attempt); // public server is shared; back off and retry
  }
}

async function reverse(lat, lng) {
  await sleep(1100); // Nominatim policy: max 1 request per second
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&lat=${lat}&lon=${lng}`;
  try {
    const a = (await fetch(url, { headers: { 'User-Agent': UA } }).then((r) => r.json())).address ?? {};
    return { line1: [a.house_number, a.road].filter(Boolean).join(' ') || null, postcode: a.postcode ?? null };
  } catch {
    return { line1: null, postcode: null };
  }
}

async function existingGyms() {
  const { SUPABASE_URL, SUPABASE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error('Set SUPABASE_URL and SUPABASE_KEY');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/gyms?select=slug,name,city,lat,lng&limit=100000`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!res.ok) throw new Error(`Supabase: ${res.status}`);
  return res.json();
}

const metros = process.argv.slice(2);
if (!metros.length || metros.some((m) => !METROS[m])) {
  throw new Error(`Usage: node supabase/scripts/import_osm_gyms.mjs <metro...>  (one of: ${Object.keys(METROS).join(', ')})`);
}

const existing = await existingGyms();
const usedSlugs = new Set(existing.map((g) => g.slug));

for (const metro of metros) {
  const { state, areas } = METROS[metro];
  const out = `supabase/seed_osm_${metro}.sql`;
  const gyms = [];
  const fills = [];
  const seen = new Set();

  for (const [area, opts = {}] of areas) {
    const city = opts.city ?? area;
    const elements = await overpass(state, area, opts.level);
    console.log(`${metro}: ${area} -> ${elements.length} OSM places`);
    for (const el of elements) {
      const t = el.tags ?? {};
      const name = t.name?.replace(/\s+/g, ' ').trim();
      const lat = el.lat ?? el.center?.lat, lng = el.lon ?? el.center?.lon;
      const key = `${el.type}/${el.id}`;
      if (!name || lat == null || seen.has(key)) continue;
      if (EXCLUDE.test(name) || EXCLUDE_NAMES.test(name) || EXCLUDE_SPORT.test(t.sport ?? '')) continue;
      if (/universit|college/i.test(t.operator ?? '')) continue; // campus gyms are for students
      if (/tkd|taekwondo|karate|martial/i.test(t.website ?? t['contact:website'] ?? '')) continue; // martial-arts schools with generic names
      if (['private', 'customers', 'no', 'members'].includes(t.access) || /appointment/i.test(t.opening_hours ?? '')) continue;
      seen.add(key);

      // Already in the catalog? Same name family within 300 m (or same city when that row has no coordinates).
      const n = norm(name);
      const line1 = t['addr:housenumber'] && t['addr:street'] ? `${t['addr:housenumber']} ${t['addr:street']}` : null;
      const match = existing.find((g) => g.slug === SAME_AS[key]) ?? existing.find((g) => {
        const gn = norm(g.name);
        const sameName = gn.startsWith(n) || n.startsWith(gn) || gn.slice(0, 6) === n.slice(0, 6);
        if (!sameName) return false;
        return g.lat != null ? meters(g, { lat, lng }) < 300 : g.city === city;
      });
      if (match) {
        if (match.lat == null) fills.push({ slug: match.slug, lat, lng, key, line1, postcode: t['addr:postcode'] });
        continue;
      }
      // OSM sometimes maps the same gym twice.
      if (gyms.some((g) => norm(g.name) === n && meters(g, { lat, lng }) < 60)) continue;

      const styles = new Set();
      for (const s of (t.sport ?? '').split(';')) if (SPORT_STYLES[s]) styles.add(SPORT_STYLES[s]);
      for (const [slug, re] of STYLE_RULES) if (re.test(name)) styles.add(slug);
      if (!styles.size) styles.add('general_fitness');

      gyms.push({
        key, name, city, lat, lng, styles: [...styles],
        line1,
        street: t['addr:street'] ?? null,
        postcode: t['addr:postcode'] ?? null,
        phone: t.phone ?? t['contact:phone'] ?? null,
        website: t.website ?? t['contact:website'] ?? null,
        hours: t.opening_hours ?? null,
      });
    }
  }

  let filled = 0;
  for (const g of gyms) {
    if (!g.line1) {
      const r = await reverse(g.lat, g.lng);
      g.line1 = r.line1;
      g.street ??= r.line1?.replace(/^\d+\s+/, '') ?? null;
      g.postcode ??= r.postcode;
      if (++filled % 25 === 0) console.log(`${metro}: ${filled} addresses looked up`);
    }
    // Chains repeat names, so add the street (then a number) until the slug is unique.
    const citySlug = slugify(g.city);
    const name = slugify(g.name);
    const base = name.includes(citySlug) ? name : `${name}-${citySlug}`;
    const street = slugify((g.street ?? '').replace(/^(north|south|east|west|[nsew])\s+/i, '').replace(/\s+(road|rd|street|st|avenue|ave|boulevard|blvd|drive|dr|parkway|pkwy|way|lane|ln)\.?$/i, ''));
    let slug = base;
    if (usedSlugs.has(slug) && street && !base.includes(street)) slug = `${base}-${street}`;
    for (let i = 2; usedSlugs.has(slug); i++) slug = `${base}-${i}`;
    usedSlugs.add(slug);
    g.slug = slug;
  }

  const rows = gyms.map((g) =>
    ` (${[q(g.slug), q(g.name), q(g.line1), q(g.city), q(state), q(g.postcode), g.lat.toFixed(6), g.lng.toFixed(6), q(g.phone), q(g.website),
       g.hours ? `${q(JSON.stringify({ text: g.hours }))}::jsonb` : 'null', q('openstreetmap'), q(`https://www.openstreetmap.org/${g.key}`), q(TODAY)].join(', ')})`);
  const styleRows = gyms.flatMap((g) => g.styles.map((s) => `(${q(g.slug)},${q(s)})`));
  const amenityRows = gyms.filter((g) => g.hours === '24/7').map((g) => `(${q(g.slug)},'open_24_hours')`);

  const sql = `-- DropSet | seed_osm_${metro}.sql  (generated by supabase/scripts/import_osm_gyms.mjs on ${TODAY}; re-runnable)
-- ${gyms.length} gyms in ${areas.map(([a, o = {}]) => o.city ?? a).join(', ')} (${state}) from OpenStreetMap. Data © OpenStreetMap contributors (ODbL).
-- No prices: OSM has none. Gyms already in the catalog are skipped.

insert into public.gyms
  (slug, name, address_line1, city, state, postal_code, lat, lng, phone, website_url, hours, data_source, source_url, data_verified_at)
values
${rows.join(',\n')}
on conflict (slug) do nothing;
${fills.map((f) => `\n-- Catalog gym found in OSM (${f.key}): fill its location.
update public.gyms set lat = ${f.lat.toFixed(6)}, lng = ${f.lng.toFixed(6)},
  address_line1 = coalesce(${q(f.line1)}, address_line1), postal_code = coalesce(${q(f.postcode)}, postal_code)
where slug = ${q(f.slug)} and lat is null;`).join('\n')}

insert into public.gym_training_styles (gym_id, style_id)
select g.id, s.id
from (values
  ${styleRows.join(',\n  ')}
) as v(gym_slug, style_slug)
join public.gyms g on g.slug = v.gym_slug
join public.training_styles s on s.slug = v.style_slug
on conflict do nothing;
${amenityRows.length ? `
insert into public.gym_amenities (gym_id, amenity_id)
select g.id, a.id
from (values ${amenityRows.join(', ')}) as v(gym_slug, amenity_slug)
join public.gyms g on g.slug = v.gym_slug
join public.amenities a on a.slug = v.amenity_slug
on conflict do nothing;
` : ''}`;

  writeFileSync(out, sql);
  console.log(`${metro}: ${gyms.length} gyms, ${fills.length} location fills, ${gyms.filter((g) => !g.line1).length} without street address -> ${out}`);
}
