/**
 * Tremores recentes na Colômbia (USGS, API FDSN pública e gratuita).
 * A fonte oficial do país é o Servicio Geológico Colombiano (SGC); linkamos
 * para ele no card.
 */
export interface Quake { id: string; mag: number; place: string; time: number; lat: number; lon: number; depth: number; url: string }

/** retângulo que cobre a Colômbia continental e San Andrés */
export const COLOMBIA_BBOX = { minlatitude: -4.3, maxlatitude: 13.6, minlongitude: -82, maxlongitude: -66.8 };

export function quakesUrl(days = 7, minMag = 2.5) {
  const q = new URLSearchParams({
    format: 'geojson',
    orderby: 'time',
    limit: '50',
    minmagnitude: String(minMag),
    starttime: new Date(Date.now() - days * 86400_000).toISOString().slice(0, 10),
    ...Object.fromEntries(Object.entries(COLOMBIA_BBOX).map(([k, v]) => [k, String(v)])),
  });
  return `https://earthquake.usgs.gov/fdsnws/event/1/query?${q}`;
}

interface Feature { id: string; properties: { mag: number; place: string; time: number; url: string }; geometry: { coordinates: [number, number, number] } }

export function parseQuakes(json: { features?: Feature[] }): Quake[] {
  return (json.features ?? []).map((f) => ({
    id: f.id,
    mag: Math.round(f.properties.mag * 10) / 10,
    place: f.properties.place,
    time: f.properties.time,
    lon: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    depth: Math.round(f.geometry.coordinates[2]),
    url: f.properties.url,
  }));
}

export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLon - aLon) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(h)));
}
