import { PageTitle, Section } from '@/components/Section';
import { Table, TBody, TD, TFoot, TH, THead, TR } from '@/components/ui/table';
import { pct } from '@/lib/format';
import { budget, COST_COLOR, COST_LABEL, COSTS, eur, FLIGHT, getPlan, TEXT, useTrip } from '@/lib/trip';
import type { Totals } from '@/lib/types';

function Mini({ t, total }: { t: Totals; total: number }) {
  return (
    <div aria-hidden className="flex h-2.5 w-28 overflow-hidden rounded-sm bg-secondary">
      {COSTS.map((k) => (t[k] ? <span key={k} style={{ width: `${pct(t[k], total)}%`, background: COST_COLOR[k] }} /> : null))}
    </div>
  );
}

export function Budget() {
  useTrip();
  const plan = getPlan();
  const b = budget(plan);
  const days = b.rows.length;
  const tiles = [
    { label: 'Total con vuelos', value: eur(b.all), note: `por persona, opción ${plan.toUpperCase()}`, main: true },
    { label: 'Para dos personas', value: eur(b.all * 2), note: 'vuelos incluidos' },
    { label: 'En destino', value: eur(b.gt), note: 'sin el vuelo desde Madrid' },
    { label: 'Media diaria en destino', value: eur(Math.round(b.gt / days)), note: `${days} días` },
  ];
  const cats = [
    ...COSTS.map((k) => ({ key: k, label: COST_LABEL[k], value: b.grand[k] })),
    { key: 'flight' as const, label: 'Vuelos desde Madrid', value: FLIGHT },
  ];
  return (
    <div className="page">
      <PageTitle title="Presupuesto estimado">Euros por persona. Se supone que los dos viajeros comparten habitación, taxi y coche.</PageTitle>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={t.main ? 'rounded-md border border-nile bg-accent p-4' : 'rounded-md border p-4'}>
            <p className="text-sm text-muted-foreground">{t.label}</p>
            <p className="font-serif text-3xl">{t.value}</p>
            <p className="text-sm text-muted-foreground">{t.note}</p>
          </div>
        ))}
      </div>

      <Section title="En qué se va el dinero">
        <div role="img" aria-label="Reparto del presupuesto por categoría" className="flex h-5 overflow-hidden rounded-sm bg-secondary">
          {cats.map((c) => (
            <span key={c.key} title={`${c.label}: ${eur(c.value)}`} style={{ width: `${pct(c.value, b.all)}%`, background: COST_COLOR[c.key] }} />
          ))}
        </div>
        <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <li key={c.key} className="flex items-center gap-2">
              <i aria-hidden className="size-3 rounded-sm" style={{ background: COST_COLOR[c.key] }} />
              {c.label}
              <b className="ml-auto">{eur(c.value)}</b>
              <span className="w-10 text-right text-muted-foreground">{pct(c.value, b.all)}%</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Día a día">
        <Table label="Presupuesto por día" className="min-w-[44rem] [&_td:nth-child(n+2)]:text-right [&_th:nth-child(n+2)]:text-right">
          <THead>
            <TR>
              <TH scope="col">Día</TH>
              {COSTS.map((k) => (
                <TH key={k} scope="col">
                  <i aria-hidden className="mr-1.5 inline-block size-2.5 rounded-full" style={{ background: COST_COLOR[k] }} />
                  {COST_LABEL[k]}
                </TH>
              ))}
              <TH scope="col">Reparto</TH>
              <TH scope="col">Total</TH>
            </TR>
          </THead>
          <TBody>
            {b.rows.map((r) => (
              <TR key={r.day.id}>
                <TH scope="row">{r.name}</TH>
                {COSTS.map((k) => (
                  <TD key={k}>{k === 'lodge' && !r.t.lodge ? <span className="text-muted-foreground">Sin noche</span> : eur(r.t[k])}</TD>
                ))}
                <TD><div className="ml-auto w-28"><Mini t={r.t} total={r.total} /></div></TD>
                <TD className="font-bold">~{eur(r.total)}</TD>
              </TR>
            ))}
          </TBody>
          <TFoot>
            <TR>
              <TH scope="row">Total en destino</TH>
              {COSTS.map((k) => (
                <TD key={k}>{eur(b.grand[k])}</TD>
              ))}
              <TD><div className="ml-auto w-28"><Mini t={b.grand} total={b.gt} /></div></TD>
              <TD className="font-bold">~{eur(b.gt)}</TD>
            </TR>
            <TR className="border-t">
              <TH scope="row">Vuelos</TH>
              <TD colSpan={5} className="!text-left">Madrid ⇄ El Cairo, ida y vuelta</TD>
              <TD>{eur(FLIGHT)}</TD>
            </TR>
            <TR className="border-t">
              <TH scope="row" colSpan={6}>Total con vuelos</TH>
              <TD className="font-serif text-xl font-bold">~{eur(b.all)}</TD>
            </TR>
          </TFoot>
        </Table>
      </Section>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {TEXT.bnotes.map((g) => (
          <section key={g.title}>
            <h2 className="mb-2 text-2xl">{g.title}</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              {g.items.filter((i) => !i.plan || i.plan === plan).map((i) => (
                <li key={i.text}>{i.text}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
