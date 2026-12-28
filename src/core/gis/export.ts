import type { Farm, Asset, Pipeline, DronePhoto } from '../../types';

type Position = [number, number];
type Geometry = { type: 'Point'; coordinates: Position } | { type: 'LineString'; coordinates: Position[] } | { type: 'Polygon'; coordinates: Position[][] };
interface Feature { type: 'Feature'; properties: Record<string, unknown>; geometry: Geometry }
interface FeatureCollection { type: 'FeatureCollection'; features: Feature[] }
const validPosition = (p: unknown): p is Position => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;

export function makeGeoJSON(data: { farms: Farm[]; assets: Asset[]; pipelines: Pipeline[]; photos: DronePhoto[] }): FeatureCollection {
  const features: Feature[] = [];
  data.farms.forEach(f => {
    if (f.boundary.length >= 3 && f.boundary.every(validPosition)) features.push({ type: 'Feature', properties: { id: f.id, name: f.name, kind: 'farm', areaAcres: f.areaAcres }, geometry: { type: 'Polygon', coordinates: [[...f.boundary, f.boundary[0]]] } });
  });
  data.assets.forEach(a => { if (validPosition([a.lng, a.lat])) features.push({ type: 'Feature', properties: { id: a.id, name: a.name, kind: a.kind, notes: a.notes }, geometry: { type: 'Point', coordinates: [a.lng, a.lat] } }); });
  data.pipelines.forEach(l => { if (l.coordinates.length >= 2 && l.coordinates.every(validPosition)) features.push({ type: 'Feature', properties: { id: l.id, name: l.name, kind: 'pipeline', diameterMm: l.diameterMm, material: l.material }, geometry: { type: 'LineString', coordinates: l.coordinates } }); });
  data.photos.forEach(p => { if (p.lat !== null && p.lng !== null && validPosition([p.lng, p.lat])) features.push({ type: 'Feature', properties: { id: p.id, name: p.name, kind: 'drone-photo', takenAt: p.takenAt }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } }); });
  return { type: 'FeatureCollection', features };
}

export function downloadText(name: string, content: string, type = 'application/geo+json'): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.style.display = 'none';
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const escapeXml = (value: unknown): string => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char] ?? char);
export function makeKml(geo: FeatureCollection): string {
  const placemarks = geo.features.map(feature => {
    const geometry = feature.geometry; const properties = feature.properties;
    let markup = '';
    if (geometry.type === 'Point') markup = `<Point><coordinates>${geometry.coordinates.join(',')}</coordinates></Point>`;
    if (geometry.type === 'LineString') markup = `<LineString><coordinates>${geometry.coordinates.map(p => p.join(',')).join(' ')}</coordinates></LineString>`;
    if (geometry.type === 'Polygon') markup = `<Polygon><outerBoundaryIs><LinearRing><coordinates>${geometry.coordinates[0].map(p => p.join(',')).join(' ')}</coordinates></LinearRing></outerBoundaryIs></Polygon>`;
    return `<Placemark><name>${escapeXml(properties.name)}</name><description>${escapeXml(properties.kind)}</description>${markup}</Placemark>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document>${placemarks}</Document></kml>`;
}

export async function importGeoJSON(file: File): Promise<FeatureCollection> {
  const parsed: unknown = JSON.parse(await file.text());
  if (!parsed || typeof parsed !== 'object' || (parsed as { type?: unknown }).type !== 'FeatureCollection' || !Array.isArray((parsed as { features?: unknown }).features)) throw new Error('Invalid GeoJSON FeatureCollection.');
  const features: Feature[] = [];
  for (const item of (parsed as { features: unknown[] }).features) {
    if (!item || typeof item !== 'object') throw new Error('GeoJSON contains an invalid feature.');
    const feature = item as { type?: unknown; geometry?: { type?: unknown; coordinates?: unknown }; properties?: unknown };
    if (feature.type !== 'Feature' || !feature.geometry || typeof feature.geometry !== 'object') throw new Error('GeoJSON feature is missing geometry.');
    const geometry = feature.geometry; const coordinates = geometry.coordinates;
    if (geometry.type === 'Point') { if (!validPosition(coordinates)) throw new Error('GeoJSON point has invalid WGS84 coordinates.'); }
    else if (geometry.type === 'LineString') { if (!Array.isArray(coordinates) || coordinates.length < 2 || !coordinates.every(validPosition)) throw new Error('GeoJSON line has invalid coordinates.'); }
    else if (geometry.type === 'Polygon') { if (!Array.isArray(coordinates) || !Array.isArray(coordinates[0]) || coordinates[0].length < 4 || !coordinates[0].every(validPosition)) throw new Error('GeoJSON polygon has invalid coordinates.'); }
    else throw new Error(`Unsupported GeoJSON geometry: ${String(geometry.type)}.`);
    const properties = feature.properties && typeof feature.properties === 'object' ? feature.properties as Record<string, unknown> : {};
    const safeGeometry: Geometry = geometry.type === 'Point' ? { type: 'Point', coordinates: coordinates as Position } : geometry.type === 'LineString' ? { type: 'LineString', coordinates: coordinates as Position[] } : { type: 'Polygon', coordinates: coordinates as Position[][] };
    features.push({ type: 'Feature', properties, geometry: safeGeometry });
  }
  return { type: 'FeatureCollection', features };
}
