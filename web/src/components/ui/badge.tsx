import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const badge = cva('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-sm font-bold [&_svg]:size-3.5', {
  variants: {
    variant: {
      neutral: 'text-muted-foreground',
      pending: 'border-primary text-primary',
      done: 'border-nile text-nile',
      /* Yellow is only ever a small fill behind black text. */
      highlight: 'border-transparent bg-gold text-black',
    },
  },
  defaultVariants: { variant: 'neutral' },
});

export const Badge = ({ className, variant, ...props }: ComponentProps<'span'> & VariantProps<typeof badge>) => (
  <span className={cn(badge({ variant }), className)} {...props} />
);
