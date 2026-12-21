import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="pt-8 pb-4 md:pt-12">
      <h1 className="text-[2.25rem] leading-[1.1] md:text-[3rem]">{title}</h1>
      {children && <p className="mt-2 max-w-[65ch] text-muted-foreground">{children}</p>}
    </header>
  );
}

export function Section({ title, id, className, children }: { title: string; id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn('mt-12 scroll-mt-20 md:mt-16', className)}>
      <h2 className="mb-4 text-[1.75rem] leading-tight md:text-[2rem]">{title}</h2>
      {children}
    </section>
  );
}
