import { TAMIL_NADU_DISTRICTS } from '../data/tamilNaduPlaces';

export interface VillageSearchResult {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  lat: number;
  lng: number;
  districtId?: string;
  boundingBox?: [number, number, number, number]; // [south, north, west, east]
  needsGeocodeQuery?: string;
}

const SUFFIX_REGEX =
  /\b(village\s*panchayat|gram\s*panchayat|grama\s*panchayat|panchayat\s*union|panchayath|panchayat|gramam|village|block|taluk|union)\b/gi;

export function normalizePanchayatQuery(raw: string): string {
  return raw
    .replace(SUFFIX_REGEX, ' ')
    .replace(/ஊராட்சி|கிராமம்|பேரூராட்சி|வட்டம்/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function phoneticNormalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/bh/g, 'b')
    .replace(/ph/g, 'p')
    .replace(/oo/g, 'u')
    .replace(/ee/g, 'i')
    .replace(/aa/g, 'a')
    .replace(/[^a-z0-9]/g, '');
}

export function isTamilNaduPincode(query: string): boolean {
  return /^6\d{5}$/.test(query.trim());
}

export function matchDistrictId(text?: string): string | undefined {
  if (!text) return undefined;
  const norm = phoneticNormalize(text);
  for (const dist of TAMIL_NADU_DISTRICTS) {
    if (norm.includes(phoneticNormalize(dist.name))) {
      return dist.id;
    }
  }
  return undefined;
}

export function searchLocalTamilNaduPlaces(
  rawQuery: string,
  preferredDistrictId?: string
): VillageSearchResult[] {
  const cleaned = normalizePanchayatQuery(rawQuery);
  if (!cleaned) return [];
  const qLower = cleaned.toLowerCase();
  const qPhonetic = phoneticNormalize(cleaned);

  const matches: Array<{ score: number; result: VillageSearchResult }> = [];

  for (const dist of TAMIL_NADU_DISTRICTS) {
    const distBoost = dist.id === preferredDistrictId ? 15 : 0;
    const distLower = dist.name.toLowerCase();
    const distPhon = phoneticNormalize(dist.name);

    if (
      distLower.includes(qLower) ||
      dist.tamilName.includes(rawQuery.trim()) ||
      (qPhonetic.length >= 3 && distPhon.includes(qPhonetic))
    ) {
      matches.push({
        score: (distLower.startsWith(qLower) ? 100 : 75) + distBoost,
        result: {
          id: `local-dist-${dist.id}`,
          name: `${dist.name} (${dist.tamilName})`,
          subtitle: `Tamil Nadu District • ${dist.places.length} Taluks & Panchayat Unions`,
          badge: 'District',
          lat: dist.lat,
          lng: dist.lng,
          districtId: dist.id,
        },
      });
    }

    for (const p of dist.places) {
      const pLower = p.name.toLowerCase();
      const pPhon = phoneticNormalize(p.name);
      if (
        pLower.includes(qLower) ||
        (qPhonetic.length >= 3 && pPhon.includes(qPhonetic))
      ) {
        matches.push({
          score: (pLower.startsWith(qLower) ? 95 : 70) + distBoost,
          result: {
            id: `local-place-${dist.id}-${p.name}`,
            name: p.name,
            subtitle: `${dist.name} District, Tamil Nadu`,
            badge: p.kind ?? 'Taluk / Union',
            lat: p.lat,
            lng: p.lng,
            districtId: dist.id,
          },
        });
      }
    }
  }

  return matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((m) => m.result);
}

interface NominatimItem {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  type?: string;
  addresstype?: string;
  boundingbox?: [string, string, string, string];
  address?: {
    village?: string;
    hamlet?: string;
    town?: string;
    city?: string;
    suburb?: string;
    county?: string;
    state_district?: string;
    state?: string;
  };
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id?: number;
    name?: string;
    city?: string;
    county?: string;
    district?: string;
    state?: string;
    osm_value?: string;
  };
}

interface IndiaPostResponse {
  Status: string;
  PostOffice?: Array<{
    Name: string;
    BranchType: string;
    Block: string;
    District: string;
    State: string;
    Pincode: string;
  }>;
}

async function queryNominatimTN(
  cleanQuery: string,
  districtName?: string
): Promise<VillageSearchResult[]> {
  const queryStr = districtName
    ? `${cleanQuery}, ${districtName}, Tamil Nadu, India`
    : `${cleanQuery}, Tamil Nadu, India`;

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&countrycodes=in&viewbox=76.1,13.6,80.4,8.0&q=${encodeURIComponent(
    queryStr
  )}`;

  const res = await fetch(url);
  if (!res.ok) return [];
  const items = (await res.json()) as NominatimItem[];

  return items
    .filter((item) => {
      const state = item.address?.state?.toLowerCase() ?? item.display_name.toLowerCase();
      return state.includes('tamil nadu') || state.includes('puducherry');
    })
    .map((item) => {
      const addr = item.address;
      const primaryName =
        addr?.village ||
        addr?.hamlet ||
        addr?.town ||
        addr?.suburb ||
        addr?.city ||
        item.display_name.split(',')[0];

      const block = addr?.county ? `${addr.county}, ` : '';
      const distName = addr?.state_district ?? '';
      const bbox = item.boundingbox
        ? ([
            Number(item.boundingbox[0]),
            Number(item.boundingbox[1]),
            Number(item.boundingbox[2]),
            Number(item.boundingbox[3]),
          ] as [number, number, number, number])
        : undefined;

      const typeLabel = item.addresstype || item.type || 'village';
      const badge =
        typeLabel === 'village' || typeLabel === 'hamlet'
          ? 'Village Panchayat'
          : typeLabel === 'administrative'
            ? 'Panchayat / Admin'
            : 'TN Place';

      return {
        id: `nom-${item.place_id}`,
        name: primaryName,
        subtitle: `${block}${distName ? `${distName}, ` : ''}Tamil Nadu`,
        badge,
        lat: Number(item.lat),
        lng: Number(item.lon),
        districtId: matchDistrictId(distName || item.display_name),
        boundingBox: bbox,
      };
    });
}

async function queryPhotonTN(
  cleanQuery: string,
  districtName?: string
): Promise<VillageSearchResult[]> {
  const q = districtName
    ? `${cleanQuery} ${districtName} Tamil Nadu`
    : `${cleanQuery} Tamil Nadu`;
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
    q
  )}&lat=11.1271&lon=78.6569&limit=6`;

  const res = await fetch(url);
  if (!res.ok) return [];
  const json = (await res.json()) as { features?: PhotonFeature[] };
  const features = json.features ?? [];

  return features
    .filter((f) => {
      const st = (f.properties.state ?? '').toLowerCase();
      return st.includes('tamil nadu') || st === '';
    })
    .map((f, idx) => {
      const p = f.properties;
      const [lng, lat] = f.geometry.coordinates;
      const distText = p.district || p.county || '';
      return {
        id: `photon-${p.osm_id ?? idx}-${lat.toFixed(4)}`,
        name: p.name || cleanQuery,
        subtitle: `${p.county ? `${p.county}, ` : ''}${
          distText ? `${distText}, ` : ''
        }Tamil Nadu`,
        badge:
          p.osm_value === 'village' || p.osm_value === 'hamlet'
            ? 'Village Panchayat'
            : 'TN Place',
        lat,
        lng,
        districtId: matchDistrictId(distText || p.name),
      };
    });
}

async function queryIndiaPostTN(rawQuery: string): Promise<VillageSearchResult[]> {
  const trimmed = rawQuery.trim();
  const isPin = isTamilNaduPincode(trimmed);
  const cleaned = normalizePanchayatQuery(trimmed);
  if (!isPin && cleaned.length < 3) return [];

  const endpoint = isPin
    ? `https://api.postalpincode.in/pincode/${trimmed}`
    : `https://api.postalpincode.in/postoffice/${encodeURIComponent(cleaned)}`;

  const res = await fetch(endpoint);
  if (!res.ok) return [];
  const data = (await res.json()) as IndiaPostResponse[];
  const offices = data?.[0]?.PostOffice ?? [];

  return offices
    .filter((po) => po.State.toLowerCase() === 'tamil nadu')
    .slice(0, 6)
    .map((po, idx) => {
      const dist = TAMIL_NADU_DISTRICTS.find(
        (d) => phoneticNormalize(d.name) === phoneticNormalize(po.District)
      );
      const blockStr =
        po.Block && po.Block !== 'NA' ? `${po.Block} Block, ` : '';
      return {
        id: `post-${po.Pincode}-${po.Name}-${idx}`,
        name: `${po.Name} (${po.Pincode})`,
        subtitle: `${blockStr}${po.District} District, Tamil Nadu`,
        badge: 'Village / BO',
        lat: dist?.lat ?? 11.1271,
        lng: dist?.lng ?? 78.6569,
        districtId: dist?.id ?? matchDistrictId(po.District),
        needsGeocodeQuery: `${po.Name}, ${
          po.Block && po.Block !== 'NA' ? po.Block : ''
        }, ${po.District}, Tamil Nadu`,
      };
    });
}

export async function resolveVillageCoordinates(
  item: VillageSearchResult
): Promise<VillageSearchResult> {
  if (!item.needsGeocodeQuery) return item;

  try {
    const [nom, pho] = await Promise.allSettled([
      queryNominatimTN(item.needsGeocodeQuery),
      queryPhotonTN(item.needsGeocodeQuery),
    ]);
    const nomHit = nom.status === 'fulfilled' ? nom.value[0] : undefined;
    const phoHit = pho.status === 'fulfilled' ? pho.value[0] : undefined;
    const best = nomHit ?? phoHit;
    if (best) {
      return {
        ...item,
        lat: best.lat,
        lng: best.lng,
        boundingBox: best.boundingBox,
        needsGeocodeQuery: undefined,
      };
    }
  } catch {
    // Fallback to district center already attached to `item`
  }
  return item;
}

export async function searchTamilNaduVillages(
  rawQuery: string,
  districtFilterName?: string,
  districtFilterId?: string
): Promise<VillageSearchResult[]> {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const cleaned = normalizePanchayatQuery(trimmed) || trimmed;
  const localResults = searchLocalTamilNaduPlaces(trimmed, districtFilterId);

  const [nomRes, photonRes, postRes] = await Promise.allSettled([
    isTamilNaduPincode(trimmed)
      ? Promise.resolve([])
      : queryNominatimTN(cleaned, districtFilterName),
    isTamilNaduPincode(trimmed)
      ? Promise.resolve([])
      : queryPhotonTN(cleaned, districtFilterName),
    queryIndiaPostTN(trimmed),
  ]);

  const combined: VillageSearchResult[] = [
    ...localResults,
    ...(nomRes.status === 'fulfilled' ? nomRes.value : []),
    ...(photonRes.status === 'fulfilled' ? photonRes.value : []),
    ...(postRes.status === 'fulfilled' ? postRes.value : []),
  ];

  // Deduplicate by normalized name + rounded coordinates (keeps distinct villages)
  const seen = new Set<string>();
  const unique: VillageSearchResult[] = [];

  for (const item of combined) {
    const coordKey = item.needsGeocodeQuery
      ? `post:${phoneticNormalize(item.name)}:${item.districtId ?? ''}`
      : `${phoneticNormalize(item.name.split('(')[0])}:${item.lat.toFixed(
          2
        )},${item.lng.toFixed(2)}`;

    if (seen.has(coordKey)) continue;
    seen.add(coordKey);
    unique.push(item);
    if (unique.length >= 10) break;
  }

  return unique;
}
