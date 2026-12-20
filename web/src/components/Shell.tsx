import { CalendarDays, Home, NotebookText, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { PlanToggle } from '@/components/PlanToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import { href } from '@/lib/router';
import { cn } from '@/lib/utils';

export const NAV = [
  { path: '/', label: 'Inicio', icon: Home },
  { path: '/itinerario', label: 'Itinerario', icon: CalendarDays },
  { path: '/presupuesto', label: 'Presupuesto', icon: Wallet },
  { path: '/notas', label: 'Notas', icon: NotebookText },
];

export function Shell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only z-50 bg-background px-4 py-3 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)]">
        <div className="page flex h-14 items-center gap-3 md:gap-6">
          <a href={href('/')} translate="no" className="inline-flex min-h-11 items-center font-serif text-[1.375rem] whitespace-nowrap">
            Egipto · 2027
          </a>
          <nav aria-label="Principal" className="hidden flex-1 self-stretch md:block">
            <ul className="flex h-full gap-1">
              {NAV.map((n) => (
                <li key={n.path} className="flex">
                  <a
                    href={href(n.path)}
                    aria-current={path === n.path ? 'page' : undefined}
                    className={cn(
                      'flex items-center border-b-2 border-transparent px-3 font-medium text-muted-foreground hover:text-foreground',
                      path === n.path && 'border-nile font-bold text-nile hover:text-nile',
                    )}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <PlanToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="pb-24 outline-none md:pb-16">
        {children}
      </main>
      <footer className="page border-t py-6 text-center text-[0.95rem] text-muted-foreground">
        Buen viaje · Safar saeed
        <br />
        Fotos de Wikimedia Commons.{' '}
        <a className="underline underline-offset-4" href="https://github.com/andreshere00/egypt-trip/blob/main/CREDITS.md">
          Ver créditos y licencias
        </a>
      </footer>
      <nav
        aria-label="Principal (móvil)"
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background px-[env(safe-area-inset-left)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid grid-cols-4">
          {NAV.map(({ path: p, label, icon: Icon }) => (
            <li key={p}>
              <a
                href={href(p)}
                aria-current={path === p ? 'page' : undefined}
                className={cn(
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-[3px] border-transparent text-[0.8rem] font-bold',
                  path === p ? 'border-nile text-nile' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
