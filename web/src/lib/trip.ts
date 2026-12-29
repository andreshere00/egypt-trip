import { useSyncExternalStore } from 'react';
import loadLegacy from 'virtual:eg-legacy';
import type { Cost, Plan, Reservation, Totals, TripDay } from './types';

export const legacy = loadLegacy();
const { TEXT, COST, EXTRA, LODGE, FLIGHT, LBL, KEYS } = legacy;

export const COSTS: Cost[] = KEYS;
export const COST_LABEL = LBL;
export const eur = legacy.eur;
export const DEPART = new Date(2027, 2, 25);
export const FIRST_NEXT = 'Reservar la entrada del Grand Egyptian Museum';

/* ---------- Shared state: same localStorage keys as the current site ---------- */
const listeners = new Set<() => void>();
let version = 0;
const emit = () => {
  version += 1;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
/** Re-renders the caller whenever the chosen plan or a booking mark changes. */
export const useTrip = () => useSyncExternalStore(subscribe, () => version);

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the choice lasts for this visit */
  }
};

/* The current site stores the plan as a bare "a" / "b" string. */
let plan: Plan = (() => {
  try {
    return localStorage.getItem('plan2') === 'b' ? 'b' : 'a';
  } catch {
    return 'a';
  }
})();
export const getPlan = () => plan;
export function setPlan(next: Plan) {
  plan = next;
  try {
    localStorage.setItem('plan2', next);
  } catch {
    /* see above */
  }
  emit();
}

let booked: Record<string, boolean> = read('reservas', {});
const bookedByDefault = new Set(Object.values(TEXT.resv).flat().filter((r) => r.booked).map((r) => r.key));
export const isBooked = (key: string) => booked[key] ?? bookedByDefault.has(key);
export function toggleBooked(key: string, on: boolean) {
  booked = { ...booked, [key]: on };
  write('reservas', booked);
  emit();
}

/* ---------- Days and costs ---------- */
export const DAYS: TripDay[] = TEXT.days;
export const daysFor = (p: Plan) => DAYS.filter((d) => !d.plan || d.plan === p);
export const planLabel = (p: Plan) => (p === 'a' ? 'Opción A · con Hurghada' : 'Opción B · con Fayún');

export interface Chip {
  kind: Cost | 'note';
  amount: number;
  text: string;
}

export interface DayCost {
  chips: Chip[][];
  t: Totals;
  total: number;
  lodge?: { room: number; n: string };
  extra: { amount: number; n: string };
}

const memo = new Map<string, DayCost>();
export function dayCost(day: TripDay): DayCost {
  const hit = memo.get(day.id);
  if (hit) return hit;
  const t: Totals = { act: 0, trans: 0, food: 0, lodge: 0 };
  const chips = (COST[day.id] ?? []).map((spec) =>
    spec
      ? spec.split(',').map<Chip>((sp) => {
          const [k, v] = sp.split(':');
          if (k === 'note') return { kind: 'note', amount: 0, text: v };
          t[k as Cost] += +v;
          return { kind: k as Cost, amount: +v, text: `${LBL[k as Cost]} ~${eur(+v)}` };
        })
      : [],
  );
  const ex = EXTRA[day.id] ?? {};
  t.food += ex.food ?? 0;
  t.trans += ex.trans ?? 0;
  const lodge = LODGE[day.id];
  if (lodge) t.lodge = lodge.room / 2;
  const total = t.act + t.trans + t.food + t.lodge;
  const out = { chips, t, total, lodge, extra: { amount: (ex.food ?? 0) + (ex.trans ?? 0), n: ex.n ?? '' } };
  memo.set(day.id, out);
  return out;
}

export function budget(p: Plan) {
  const days = daysFor(p);
  const rows = days.map((d) => ({ day: d, name: legacy.NAMES[d.id], ...dayCost(d) }));
  const grand: Totals = { act: 0, trans: 0, food: 0, lodge: 0 };
  rows.forEach((r) => COSTS.forEach((k) => (grand[k] += r.t[k])));
  const gt = grand.act + grand.trans + grand.food + grand.lodge;
  return { rows, grand, gt, all: gt + FLIGHT };
}

/* ---------- Bookings ---------- */
export const reservations = (p: Plan): Reservation[] => TEXT.resv[p];
export const pendingReservations = (p: Plan) => reservations(p).filter((r) => !isBooked(r.key));

export function daysToGo(now = new Date()) {
  return Math.ceil((DEPART.getTime() - now.getTime()) / 864e5);
}

export { FLIGHT, TEXT };

/** One colour per cost kind; shared by chips, the budget bar and its legend. */
export const COST_COLOR: Record<Cost | 'flight', string> = {
  act: 'var(--primary)',
  trans: 'var(--lapis)',
  food: 'var(--papyrus)',
  lodge: 'var(--nile)',
  flight: 'var(--gold)',
};
