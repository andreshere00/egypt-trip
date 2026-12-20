import { useEffect } from 'react';
import { Shell } from '@/components/Shell';
import { Budget } from '@/pages/Budget';
import { Home } from '@/pages/Home';
import { Itinerary } from '@/pages/Itinerary';
import { Notes } from '@/pages/Notes';
import { useRoute } from '@/lib/router';

export function App() {
  const { path, params } = useRoute();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);
  const known = ['/itinerario', '/presupuesto', '/notas'].includes(path) ? path : '/';
  return (
    <Shell path={known}>
      {known === '/' && <Home />}
      {known === '/itinerario' && <Itinerary params={params} />}
      {known === '/presupuesto' && <Budget />}
      {known === '/notas' && <Notes />}
    </Shell>
  );
}
