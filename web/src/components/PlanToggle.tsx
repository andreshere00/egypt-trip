import { Check } from 'lucide-react';
import { getPlan, setPlan, useTrip } from '@/lib/trip';
import type { Plan } from '@/lib/types';
import { cn } from '@/lib/utils';

const LABEL: Record<Plan, { short: string; long: string }> = {
  a: { short: 'Opción A', long: 'con Hurghada' },
  b: { short: 'Opción B', long: 'con Fayún' },
};

/** The A/B selector: a check and a fill, never colour alone. */
export function PlanToggle({ className }: { className?: string }) {
  useTrip();
  const plan = getPlan();
  return (
    <div role="group" aria-label="Opción de itinerario" className={cn('inline-flex overflow-hidden rounded-md border border-input', className)}>
      {(['a', 'b'] as Plan[]).map((p) => (
        <button
          key={p}
          type="button"
          aria-pressed={plan === p}
          title={`${LABEL[p].short}: ${LABEL[p].long}`}
          onClick={() => setPlan(p)}
          className={cn(
            'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 px-3 text-[0.95rem] font-bold not-first:border-l not-first:border-input',
            plan === p ? 'bg-accent text-accent-foreground shadow-[inset_0_-3px_0_var(--nile)]' : 'hover:bg-secondary',
          )}
        >
          {plan === p && <Check aria-hidden className="size-4" strokeWidth={2.5} />}
          <span className="sm:hidden">{p.toUpperCase()}</span>
          <span className="hidden sm:inline">{LABEL[p].short}</span>
          <span className="hidden xl:inline font-medium">· {LABEL[p].long}</span>
        </button>
      ))}
    </div>
  );
}
