import { legacy } from './trip';

/* Photos live in legacy/assets/img; Vite hashes and copies the ones in use. */
const files = import.meta.glob<string>('../../../legacy/assets/img/*.jpg', { eager: true, import: 'default', query: '?url' });
const byName = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace('.jpg', ''), url]));

export interface PlacePhoto {
  id: string;
  title: string;
  why: string;
  url: string;
  by: string;
  lic: string;
}

/** The place card of a map pin or itinerary event, or null when the place has no entry. */
export function placeOf(id: string | null | undefined): PlacePhoto | null {
  if (!id) return null;
  const place = legacy.PLACE[id];
  const geo = legacy.P[id];
  if (!place || !geo) return null;
  const credit = place.img ? legacy.PH[place.img] : undefined;
  return {
    id,
    title: geo.full,
    why: place.why,
    url: place.img ? (byName[place.img] ?? '') : '',
    by: credit?.by ?? '',
    lic: credit?.lic ?? '',
  };
}
