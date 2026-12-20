import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 py-2 text-[0.9375rem] font-semibold transition-[opacity,transform] duration-150 active:translate-y-px disabled:opacity-45 [&_svg]:size-[1.125rem] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'border-primary bg-primary text-primary-foreground hover:border-primary-hover hover:bg-primary-hover',
        outline: 'border-input bg-transparent text-foreground hover:bg-secondary',
        link: 'border-transparent px-0 text-pine underline underline-offset-4 hover:decoration-2',
        ghost: 'border-transparent text-foreground hover:bg-secondary',
      },
      size: { default: '', icon: 'size-11 px-0' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : 'button';
  return <Comp type={asChild ? undefined : 'button'} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
