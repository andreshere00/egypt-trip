import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import type { Plugin } from 'vite';

const ID = 'virtual:eg-legacy';
const legacy = (path: string) => fileURLToPath(new URL(`../../legacy/${path}`, import.meta.url));

const strip = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const all = (re: RegExp, text: string) => Array.from(text.matchAll(re));

/** Returns the source between two markers, failing the build if the legacy code moved. */
function slice(source: string, from: string, to: string): string {
  const a = source.indexOf(from);
  const b = source.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`legacy-data: cannot find “${from.trim()}” … “${to.trim()}” in legacy/assets/js/app.js`);
  return source.slice(a, b);
}

/** The text content of the current site: days, bookings, comparison table and notes. */
function parseHtml(html: string) {
  const days = all(/<section class="day (\w+)" id="(\w+)" data-date="(\d+)" data-z="(\w+)"(?: data-plan="(a|b)")?>([\s\S]*?)<\/section>/g, html).map((m) => {
    const body = m[6];
    const date = body.match(/<div class="date">([\s\S]*?)<\/div>/)?.[1] ?? '';
    const span = (cls: string) => strip(date.match(new RegExp(`<span class="${cls}">([\\s\\S]*?)</span>`))?.[1] ?? '');
    const events = all(/<li class="ev( [\w ]+)?"><span class="time">([\s\S]*?)<\/span><div><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p>(?:<p class="pend">([\s\S]*?)<\/p>)?<\/div><\/li>/g, body).map((e) => ({
      flag: (e[1] ?? '').trim(),
      time: strip(e[2]),
      title: strip(e[3]),
      text: strip(e[4]),
      pending: e[5] ? strip(e[5]).replace(/^Pendiente:\s*/, '') : '',
    }));
    return { id: m[2], zone: m[1], date: +m[3], plan: m[5] ?? '', dow: span('dow'), place: span('place'), badge: span('badge'), events };
  });
  if (days.length !== 14 || days.some((d) => !d.events.length)) throw new Error('legacy-data: the day sections of legacy/index.html changed shape');

  const resvBlock = (plan: string) => html.match(new RegExp(`<ul class="resv" data-plan="${plan}">([\\s\\S]*?)</ul>`))?.[1] ?? '';
  const resv = Object.fromEntries(
    ['a', 'b'].map((plan) => [
      plan,
      all(/<li data-next="([^"]*)" data-when="([^"]*)"><label><input type="checkbox" data-r="([^"]*)"( checked)?><span><b>([\s\S]*?)<\/b><span class="det">([\s\S]*?)<\/span>(?:<a class="rlink" href="([^"]*)"[^>]*>([^<]*)<\/a>)?/g, resvBlock(plan)).map((r) => ({
        next: r[1], when: r[2], key: r[3], booked: !!r[4], title: strip(r[5]), detail: strip(r[6]), url: r[7] ?? '', linkText: r[8] ?? '',
      })),
    ]),
  );

  const aviso = strip(html.match(/<div class="aviso"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '');
  const compare = all(/<tr><th scope="row">([^<]+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g, html).map((r) => ({ label: r[1], a: r[2], b: r[3] }));

  const notes = Object.fromEntries(
    ['a', 'b'].map((plan) => {
      const block = html.match(new RegExp(`<div data-plan="${plan}">\\s*<h2>Por qué este orden</h2>\\s*<ul>([\\s\\S]*?)</ul>`))?.[1] ?? '';
      return [plan, all(/<li><strong>([^<]+)<\/strong>([\s\S]*?)<\/li>/g, block).map((l) => ({ label: l[1].replace(/:$/, ''), text: strip(l[2]) }))];
    }),
  );

  const bnotes = all(/<div>\s*<h3>([^<]+)<\/h3>\s*<ul>([\s\S]*?)<\/ul>\s*<\/div>/g, html.slice(html.indexOf('class="bnotes"'), html.indexOf('id="notas"'))).map((g) => ({
    title: g[1],
    items: all(/<li(?: data-plan="(a|b)")?>([\s\S]*?)<\/li>/g, g[2]).map((l) => ({ plan: l[1] ?? '', text: strip(l[2]) })),
  }));

  if (!compare.length || !notes.a.length || !notes.b.length || !resv.a.length || !resv.b.length || bnotes.length !== 2) {
    throw new Error('legacy-data: the text sections of legacy/index.html changed shape');
  }
  return { days, resv, aviso, compare, notes, bnotes };
}

/**
 * Exposes the data and map drawing of the current site (legacy/) to the app,
 * so prices, times and places are never copied by hand.
 */
export function legacyData(): Plugin {
  return {
    name: 'eg-legacy-data',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return;
      this.addWatchFile(legacy('assets/js/app.js'));
      this.addWatchFile(legacy('index.html'));
      const app = readFileSync(legacy('assets/js/app.js'), 'utf8');
      const html = readFileSync(legacy('index.html'), 'utf8');
      /* Everything before the per-day assembly is plain data and pure functions. */
      const data = slice(app, '  var NS =', '  /* ---------- Montaje de cada día');
      return [
        'export default function loadLegacy() {',
        data,
        `var TEXT = ${JSON.stringify(parseHtml(html))};`,
        'return { TEXT, eur, LBL, KEYS, FLIGHT, LODGE, COST, EXTRA, OPTS, P, PLACE, PH, EVP, MAPS, NAMES, drawMap };',
        '}',
      ].join('\n');
    },
  };
}
