import { Check, Info } from 'lucide-react';
import { HeaderArt } from '@/components/HeaderArt';
import { Section } from '@/components/Section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { href } from '@/lib/router';
import { budget, daysToGo, eur, getPlan, isBooked, pendingReservations, planLabel, reservations, setPlan, TEXT, toggleBooked, useTrip } from '@/lib/trip';
import type { Plan } from '@/lib/types';
import { cn } from '@/lib/utils';

export function Home() {
  useTrip();
  const plan = getPlan();
  const pending = pendingReservations(plan);
  const all = reservations(plan);
  const next = pending[0];
  const left = daysToGo();
  const total = budget(plan).all;
  return (
    <>
      <div className="border-b bg-muted">
        <div className="page pt-8 md:pt-12">
          <p className="text-sm font-bold tracking-widest text-nile uppercase">25–31 de marzo de 2027 · dos viajeros</p>
          <h1 className="mt-1 text-[2.75rem] leading-[1.05] md:text-[4rem]">Egipto en siete días</h1>
          <p className="mt-2 max-w-[60ch] text-muted-foreground">
            El Cairo, Luxor y Hurghada, con un globo al amanecer. Alternativa: Alejandría y Fayún.{' '}
            <b className="text-foreground">{left > 0 ? `Faltan ${left} días.` : left === 0 ? 'Es hoy.' : 'El viaje ya empezó.'}</b>
          </p>
        </div>
        <div className="page overflow-hidden pt-4">
          <HeaderArt />
        </div>
      </div>

      <div className="page">
        <section aria-label="Estado del viaje" className="mt-8 grid gap-3 md:mt-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="rounded-md border border-nile bg-accent p-5">
            <p className="text-sm font-bold tracking-widest text-accent-foreground uppercase">Siguiente paso</p>
            {next ? (
              <>
                <h2 className="mt-1 text-2xl leading-tight">{next.next}</h2>
                <p className="mt-1 text-muted-foreground">{next.when}</p>
                <Button asChild className="mt-4 border-primary bg-primary text-primary-foreground hover:bg-primary-hover">
                  <a href="#reservas" onClick={(e) => { e.preventDefault(); document.getElementById('reservas')?.scrollIntoView(); }}>Ir a reservas</a>
                </Button>
              </>
            ) : (
              <>
                <h2 className="mt-1 text-2xl leading-tight">Todo reservado</h2>
                <p className="mt-1 text-muted-foreground">Solo queda repasar el itinerario y hacer la maleta.</p>
                <Button asChild variant="outline" className="mt-4">
                  <a href={href('/itinerario')}>Ver itinerario</a>
                </Button>
              </>
            )}
          </div>
          <div className="rounded-md border p-5">
            <p className="text-sm font-bold tracking-widest text-muted-foreground uppercase">Por reservar</p>
            <p className="mt-1 font-serif text-4xl">{pending.length} de {all.length}</p>
            <p className="text-muted-foreground">{pending.length ? 'Marcad cada reserva cuando esté hecha.' : 'Todo hecho.'}</p>
          </div>
          <div className="rounded-md border p-5">
            <p className="text-sm font-bold tracking-widest text-muted-foreground uppercase">Cuánto cuesta</p>
            <p className="mt-1 font-serif text-4xl">{eur(total)}</p>
            <p className="text-muted-foreground">por persona, vuelos incluidos · {planLabel(plan)}</p>
          </div>
        </section>

        <Section title="Dos rutas, una diferencia" id="opciones">
          <Table>
            <THead>
              <TR>
                <TD />
                {(['a', 'b'] as Plan[]).map((p) => (
                  <TH key={p} scope="col">
                    <button
                      type="button"
                      aria-pressed={plan === p}
                      onClick={() => setPlan(p)}
                      className={cn('inline-flex min-h-11 items-center gap-1 rounded-md border px-3 text-left font-bold', plan === p ? 'border-nile bg-accent text-accent-foreground' : 'border-input hover:bg-secondary')}
                    >
                      {plan === p && <Check aria-hidden className="size-4" />}
                      Opción {p.toUpperCase()}: {p === 'a' ? 'con Hurghada' : 'con Fayún'}
                    </button>
                  </TH>
                ))}
              </TR>
            </THead>
            <TBody>
              {TEXT.compare.map((r) => (
                <TR key={r.label}>
                  <TH scope="row">{r.label}</TH>
                  <TD className={cn(plan === 'a' && 'bg-muted/60')}>{r.a}</TD>
                  <TD className={cn(plan === 'b' && 'bg-muted/60')}>{r.b}</TD>
                </TR>
              ))}
              <TR>
                <TH scope="row">Total por persona</TH>
                <TD className={cn('font-bold', plan === 'a' && 'bg-muted/60')}>{eur(budget('a').all)}</TD>
                <TD className={cn('font-bold', plan === 'b' && 'bg-muted/60')}>{eur(budget('b').all)}</TD>
              </TR>
            </TBody>
          </Table>
        </Section>

        <Section title="Qué falta por reservar" id="reservas">
          <div role="note" className="mb-4 flex gap-3 rounded-md border bg-muted p-4">
            <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-nile" />
            <p>{TEXT.aviso}</p>
          </div>
          <ul className="grid gap-2 md:grid-cols-2">
            {all.map((r) => {
              const done = isBooked(r.key);
              return (
                <li key={r.key}>
                  <label className={cn('flex min-h-14 cursor-pointer items-start gap-3 rounded-md border p-3 hover:bg-secondary', done && 'bg-muted')}>
                    <input type="checkbox" checked={done} onChange={(e) => toggleBooked(r.key, e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--nile)]" />
                    <span className="min-w-0 flex-1">
                      <b className={cn('block', done && 'line-through decoration-1')}>{r.title}</b>
                      <span className="block text-muted-foreground">{r.detail}</span>
                      {r.url && (
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 font-bold text-nile underline underline-offset-4">{r.linkText}</a>
                      )}
                    </span>
                    <Badge variant={done ? 'done' : 'pending'}>{done && <Check aria-hidden />}{done ? 'Reservado' : 'Sin reservar'}</Badge>
                  </label>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </>
  );
}
