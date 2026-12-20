import * as P from '@radix-ui/react-progress';

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <P.Root value={value} aria-label={label} className="h-1.5 w-full overflow-hidden bg-secondary">
      <P.Indicator
        className="h-full w-full origin-left bg-primary transition-transform duration-200"
        style={{ transform: `scaleX(${value / 100})` }}
      />
    </P.Root>
  );
}
