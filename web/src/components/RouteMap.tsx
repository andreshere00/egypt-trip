import { useEffect, useRef, useState } from 'react';
import { PlaceCard } from '@/components/PlaceCard';
import { legacy } from '@/lib/trip';
import type { MapCfg } from '@/lib/types';

/**
 * Draws one day map with the current site's drawMap() (routes, roads, distances)
 * and adds the "por qué ir" card for each pin.
 */
export function RouteMap({ cfg }: { cfg: MapCfg }) {
  const host = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<string | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const stub = document.createElement('div');
    stub.innerHTML = '<ul class="events"></ul>';
    legacy.drawMap(cfg, stub);
    const box = stub.querySelector('.mapbox');
    el.replaceChildren(...(box ? [box] : []));
    el.querySelectorAll<SVGElement>('.pin').forEach((pin) => {
      pin.addEventListener('click', () => setPlace(pin.getAttribute('data-place')));
      pin.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
          e.preventDefault();
          setPlace(pin.getAttribute('data-place'));
        }
      });
    });
  }, [cfg]);

  return (
    <div className="mapview">
      <div ref={host} />
      {place && (
        <div className="mt-3">
          <PlaceCard id={place} floating onClose={() => setPlace(null)} />
        </div>
      )}
    </div>
  );
}
