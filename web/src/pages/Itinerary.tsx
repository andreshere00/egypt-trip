import { ArrowRight, Camera, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PageTitle } from '@/components/Section';
import { PlaceCard } from '@/components/PlaceCard';
import { RouteMap } from '@/components/RouteMap';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { placeOf } from '@/lib/photos';
import { href } from '@/lib/router';
import { COST_COLOR, COST_LABEL, COSTS, dayCost, daysFor, eur, getPlan, legacy, useTrip } from '@/lib/trip';
import type { OptionGroups, TripDay } from '@/lib/types';
import { cn } from '@/lib/utils';

const GROUPS: { key: keyof OptionGroups; label: string; color: string }[] = [
  { key: 'trans', label: 'Cómo moverse', color: 'var(--lapis)' },
  { key: 'tick', label: 'Entradas', color: 'var(--gold)' },
  { key: 'food', label: 'Dónde comer', color: 'var(--papyrus)' },
  { key: 'sleep', label: 'Dónde dormir', color: 'var(--nile)' },
];

const marks = (plan: string): Record<number, string> => ({ 28: 'Cumple', [plan === 'a' ? 29 : 30]: 'Globo' });

export function Itinerary({ params }: { params: URLSearchParams }) {
  useTrip();
  const plan = getPlan();
  const days = daysFor(plan);
  const wanted = Number(params.get('dia'));
  const day = days.find((d) => d.date === wanted) ?? days[0];
  const idx = days.indexOf(day);
  const next = days[idx + 1];
  const mark = marks(plan);
  const list = useRef<HTMLUListElement>(null);
  /* Keep the chosen day in view in the sideways-scrolling picker (without moving the page). */
  useEffect(() => {
    const ul = list.current;
    const cur = ul?.querySelector<HTMLElement>('[aria-current="page"]');
    if (ul && cur) ul.scrollLeft = cur.offsetLeft - (ul.clientWidth - cur.offsetWidth) / 2;
  }, [day.id]);

  return (
    <div className="page">
      <PageTitle title="Itinerario">
        Cada día empieza con su mapa: rutas y distancias entre paradas. Son esquemas con trazados aproximados, sirven para orientarse y no para navegar. Precios y tiempos son estimaciones.
      </PageTitle>

      <nav aria-label="Días del viaje" className="sticky top-14 z-20 -mx-4 border-b bg-background px-4 md:mx-0 md:px-0">
        <ul ref={list} className="relative flex gap-1 overflow-x-auto py-2">
          {days.map((d) => (
            <li key={d.id} className="shrink-0">
              <a
                href={href('/itinerario', { dia: String(d.date) })}
                aria-current={d.id === day.id ? 'page' : undefined}
                className={cn(
                  'flex min-h-14 min-w-14 flex-col items-center justify-center rounded-md border border-transparent px-2 leading-tight hover:bg-secondary',
                  d.id === day.id && 'border-nile bg-accent text-accent-foreground shadow-[inset_0_-3px_0_var(--nile)]',
                )}
              >
                <b className="font-serif text-xl">{d.date}</b>
                <span className="text-sm">{d.dow.slice(0, 3)}</span>
                {mark[d.date] && <em className="mt-0.5 rounded-sm bg-gold px-1 text-[0.7rem] font-bold tracking-wide text-black uppercase not-italic">{mark[d.date]}</em>}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <DayCard key={day.id} day={day} />

      <div className="mt-6 flex justify-end">
        {next ? (
          <a href={href('/itinerario', { dia: String(next.date) })} className="inline-flex min-h-11 items-center gap-2 font-bold text-nile underline-offset-4 hover:underline">
            Siguiente: {next.dow} {next.date}, {next.place} <ArrowRight aria-hidden className="size-4" />
          </a>
        ) : (
          <a href={href('/presupuesto')} className="inline-flex min-h-11 items-center gap-2 font-bold text-nile underline-offset-4 hover:underline">
            Ver el presupuesto <ArrowRight aria-hidden className="size-4" />
          </a>
        )}
      </div>
    </div>
  );
}

function DayCard({ day }: { day: TripDay }) {
  const cost = dayCost(day);
  const maps = legacy.MAPS[day.id] ?? [];
  const places = legacy.EVP[day.id] ?? [];
  const [open, setOpen] = useState<string | null>(null);
  const opts = legacy.OPTS[day.id];
  const groups = GROUPS.filter((g) => opts?.[g.key]);
  return (
    <article className="enter mt-6" aria-labelledby="day-title">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h2 id="day-title" className="text-[1.75rem] md:text-[2.25rem]">
          {day.dow} {day.date} · {day.place}
        </h2>
        <div className="flex items-center gap-2">
          {day.badge && <Badge variant="highlight">{day.badge}</Badge>}
          <span className="font-bold">Día: ~{eur(cost.total)} <span className="font-normal text-muted-foreground">por persona</span></span>
        </div>
      </header>

      {maps.length > 0 && (
        <div className="mt-4 grid gap-4">
          {maps.map((m) => (
            <RouteMap key={m.title} cfg={m} />
          ))}
        </div>
      )}

      <ol className="mt-6 grid gap-3">
        {day.events.map((ev, i) => {
          const place = placeOf(places[i]);
          const chips = cost.chips[i] ?? [];
          const id = `${day.id}-${i}`;
          return (
            <li key={id} className={cn('grid gap-x-4 gap-y-2 rounded-md border p-4 sm:grid-cols-[5.5rem_1fr]', ev.flag.includes('new') && 'border-nile', ev.flag.includes('opt') && 'border-dashed')}>
              <span className="font-serif text-xl text-nile">{ev.time}</span>
              <div className="min-w-0">
                <h3 className="flex flex-wrap items-center gap-2 text-xl leading-snug">
                  {ev.title}
                  {ev.flag.includes('opt') && <Badge>Opcional</Badge>}
                  {ev.flag.includes('new') && <Badge variant="done">Nuevo</Badge>}
                </h3>
                <p className="mt-1">{ev.text}</p>
                {ev.pending && (
                  <p className="mt-2 flex gap-2 rounded-md border border-primary p-3">
                    <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span><b>Pendiente:</b> {ev.pending}</span>
                  </p>
                )}
                {(chips.length > 0 || place) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {chips.map((c, k) => (
                      <span key={k} className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[0.95rem]">
                        {c.kind !== 'note' && <i aria-hidden className="size-2.5 rounded-full" style={{ background: COST_COLOR[c.kind] }} />}
                        {c.text}
                      </span>
                    ))}
                    {place && (
                      <button
                        type="button"
                        aria-expanded={open === id}
                        aria-label={`Por qué ir: ${place.title}`}
                        onClick={() => setOpen(open === id ? null : id)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-nile px-3 font-bold text-nile hover:bg-accent"
                      >
                        <Camera aria-hidden className="size-4" /> ¿Por qué ir?
                      </button>
                    )}
                  </div>
                )}
                {place && open === id && (
                  <div className="mt-3">
                    <PlaceCard id={places[i]!} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <section aria-label="Coste del día" className="mt-4 rounded-md border bg-muted p-4">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COSTS.map((k) => (
            <div key={k}>
              <dt className="text-sm text-muted-foreground">{COST_LABEL[k]}</dt>
              <dd className="font-serif text-xl">{k === 'lodge' && !cost.lodge ? 'Sin noche' : `~${eur(cost.t[k])}`}</dd>
            </div>
          ))}
          <div>
            <dt className="text-sm text-muted-foreground">Total día</dt>
            <dd className="font-serif text-xl font-bold">~{eur(cost.total)}</dd>
          </div>
        </dl>
        {cost.extra.n && <p className="mt-2 text-sm text-muted-foreground">Incluye {eur(cost.extra.amount)} en {cost.extra.n} que no figuran arriba.</p>}
        <p className="mt-1 text-sm text-muted-foreground">
          {cost.lodge ? `Alojamiento: habitación doble a ~${eur(cost.lodge.room)} la noche (${cost.lodge.n}), repartida entre dos.` : 'Sin alojamiento: el vuelo sale por la noche.'}
        </p>
      </section>

      {groups.length > 0 && opts && (
        <Tabs defaultValue={groups[0].key} className="mt-6">
          <TabsList aria-label="Opciones del día">
            {groups.map((g) => (
              <TabsTrigger key={g.key} value={g.key}>{g.label}</TabsTrigger>
            ))}
          </TabsList>
          {groups.map((g) => (
            <TabsContent key={g.key} value={g.key} className="pt-4">
              <ul className="grid gap-3 md:grid-cols-2">
                {opts[g.key]!.map(([title, price, note]) => (
                  <li key={title} className="rounded-md border border-l-4 p-3" style={{ borderLeftColor: g.color }}>
                    <b>{title}</b>
                    {price && <span className="ml-2 rounded-md border px-1.5 text-sm whitespace-nowrap">{price}</span>}
                    <span className="mt-0.5 block text-muted-foreground">{note}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </article>
  );
}
