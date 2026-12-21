import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { placeOf } from '@/lib/photos';

/** "Por qué ir": photo, reason and credit of one place. Closes with Escape. */
export function PlaceCard({ id, onClose, floating = false }: { id: string; onClose?: () => void; floating?: boolean }) {
  const place = placeOf(id);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!onClose) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  useEffect(() => {
    if (floating) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [floating, id]);
  if (!place) return null;
  return (
    <div ref={ref} role="group" aria-label={`Por qué ir: ${place.title}`} className="enter grid overflow-hidden rounded-md border bg-card sm:grid-cols-[minmax(0,14rem)_1fr]">
      {place.url && <img src={place.url} alt={place.title} width={320} height={200} loading="lazy" className="aspect-[8/5] h-full w-full object-cover" />}
      <div className="relative p-4 pr-12 sm:col-start-2">
        {onClose && (
          <button type="button" aria-label="Cerrar" onClick={onClose} className="absolute top-1 right-1 inline-flex size-11 items-center justify-center rounded-md hover:bg-secondary">
            <X aria-hidden className="size-5" />
          </button>
        )}
        <h4 className="font-serif text-xl">{place.title}</h4>
        <p className="mt-1">{place.why}</p>
        {place.by && <p className="mt-2 text-sm text-muted-foreground">Foto: {place.by} · {place.lic} (Wikimedia Commons)</p>}
      </div>
    </div>
  );
}
