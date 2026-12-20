import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Card = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('rounded-md border bg-card p-5 text-card-foreground', className)} {...props} />
);
