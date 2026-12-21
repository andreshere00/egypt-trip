import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

const prefersDark = () => {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

export function ThemeToggle() {
  const [dark, setDark] = useState(prefersDark);
  /* Keep the icon right when the system theme changes while the page is open. */
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setDark(prefersDark());
    system.addEventListener('change', sync);
    return () => system.removeEventListener('change', sync);
  }, []);
  const label = dark ? 'Usar tema claro' : 'Usar tema oscuro';
  const toggle = () => {
    const next = prefersDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
      m.content = next === 'dark' ? '#0E1214' : '#FFFFFF';
    });
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage unavailable: the choice lasts for this visit */
    }
    setDark(next === 'dark');
  };
  return (
    <Button variant="outline" size="icon" aria-label={label} title={label} onClick={toggle}>
      {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  );
}
