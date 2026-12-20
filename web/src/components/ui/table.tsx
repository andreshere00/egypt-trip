import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Scrolls sideways inside its own region on narrow screens; keyboard reachable. */
export const Table = ({ className, label = 'Tabla desplazable', ...props }: ComponentProps<'table'> & { label?: string }) => (
  <div className="overflow-x-auto rounded-md border" tabIndex={0} role="region" aria-label={label}>
    <table className={cn('w-full min-w-[34rem] border-collapse text-left [&_tbody_tr:last-child]:border-b-0 [&_tbody_tr]:border-b', className)} {...props} />
  </div>
);
export const THead = (p: ComponentProps<'thead'>) => <thead {...p} className={cn('border-b bg-muted', p.className)} />;
export const TBody = (p: ComponentProps<'tbody'>) => <tbody {...p} />;
export const TFoot = (p: ComponentProps<'tfoot'>) => <tfoot {...p} className={cn('border-t bg-muted', p.className)} />;
export const TR = (p: ComponentProps<'tr'>) => <tr {...p} />;
export const TH = ({ className, ...p }: ComponentProps<'th'>) => <th {...p} className={cn('px-3 py-2.5 align-top font-bold', className)} />;
export const TD = ({ className, ...p }: ComponentProps<'td'>) => <td {...p} className={cn('px-3 py-2.5 align-top', className)} />;
