export type Plan = 'a' | 'b';
export type Cost = 'act' | 'trans' | 'food' | 'lodge';
export type Totals = Record<Cost, number>;

export interface TripEvent {
  flag: string;
  time: string;
  title: string;
  text: string;
  pending: string;
}

export interface TripDay {
  id: string;
  zone: string;
  date: number;
  plan: Plan | '';
  dow: string;
  place: string;
  badge: string;
  events: TripEvent[];
}

export interface Reservation {
  next: string;
  when: string;
  key: string;
  /** Already booked for everyone; a mark saved in the browser wins. */
  booked: boolean;
  title: string;
  detail: string;
  /** Page of the booked activity, or empty. */
  url: string;
  linkText: string;
}

export type OptionItem = [title: string, price: string, note: string];
export type OptionGroups = Partial<Record<'trans' | 'tick' | 'food' | 'sleep', OptionItem[]>>;

export interface MapCfg {
  title: string;
  box: number[];
  mode: 'car' | 'rail' | 'air' | 'boat';
  sea?: boolean;
}

export interface Place {
  img?: string;
  why: string;
}

export interface PlaceGeo {
  lon: number;
  lat: number;
  l: string;
  full: string;
  t: string;
}

export interface Legacy {
  TEXT: {
    days: TripDay[];
    resv: Record<Plan, Reservation[]>;
    aviso: string;
    compare: { label: string; a: string; b: string }[];
    notes: Record<Plan, { label: string; text: string }[]>;
    bnotes: { title: string; items: { plan: Plan | ''; text: string }[] }[];
  };
  eur: (n: number) => string;
  LBL: Record<Cost, string>;
  KEYS: Cost[];
  FLIGHT: number;
  LODGE: Record<string, { room: number; n: string }>;
  COST: Record<string, string[]>;
  EXTRA: Record<string, { food?: number; trans?: number; n?: string }>;
  OPTS: Record<string, OptionGroups>;
  P: Record<string, PlaceGeo>;
  PLACE: Record<string, Place>;
  PH: Record<string, { by: string; lic: string; url?: string; src?: string }>;
  EVP: Record<string, (string | null)[]>;
  MAPS: Record<string, MapCfg[]>;
  NAMES: Record<string, string>;
  drawMap: (cfg: MapCfg, day: HTMLElement) => void;
}
