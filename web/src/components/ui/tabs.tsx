import * as T from '@radix-ui/react-tabs';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Tabs = T.Root;
export const TabsContent = T.Content;

export const TabsList = ({ className, ...props }: ComponentProps<typeof T.List>) => (
  <T.List className={cn('flex overflow-x-auto overflow-y-hidden border-b sm:gap-1', className)} {...props} />
);

export const TabsTrigger = ({ className, ...props }: ComponentProps<typeof T.Trigger>) => (
  <T.Trigger
    className={cn(
      'relative -mb-px min-h-11 shrink-0 grow border-b-2 border-transparent px-1.5 text-[0.9375rem] font-semibold sm:grow-0 sm:px-3 text-muted-foreground hover:text-foreground focus-visible:-outline-offset-2 data-[state=active]:border-nile data-[state=active]:text-nile',
      className,
    )}
    {...props}
  />
);
