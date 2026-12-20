import { PageTitle } from '@/components/Section';
import { getPlan, planLabel, TEXT, useTrip } from '@/lib/trip';

export function Notes() {
  useTrip();
  const plan = getPlan();
  return (
    <div className="page">
      <PageTitle title="Por qué este orden">Las razones de cada día. {planLabel(plan)}; cambia de opción arriba para ver la otra.</PageTitle>
      <ul className="grid gap-3">
        {TEXT.notes[plan].map((n) => (
          <li key={n.label} className="grid gap-1 rounded-md border p-4 sm:grid-cols-[6rem_1fr] sm:gap-4">
            <b className="font-serif text-xl text-nile">{n.label}</b>
            <span>{n.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
