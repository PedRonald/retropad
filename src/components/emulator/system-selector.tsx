'use client';

import { SYSTEMS, type SystemId } from '@/lib/systems';
import { cn } from '@/lib/utils';

interface SystemSelectorProps {
  value?: SystemId;
  onChange: (id: SystemId) => void;
}

export function SystemSelector({ value, onChange }: SystemSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {SYSTEMS.map((sys) => {
        const active = value === sys.id;
        return (
          <button
            key={sys.id}
            onClick={() => onChange(sys.id)}
            className={cn(
              'group relative flex flex-col items-center justify-center gap-1.5 rounded-lg border p-3 transition-all',
              'hover:scale-[1.02] hover:border-primary/40',
              active
                ? 'border-primary bg-primary/10 glow-accent'
                : 'border-border bg-card/40 hover:bg-card'
            )}
            title={`${sys.name} (${sys.year})`}
          >
            <span className="text-2xl leading-none transition-transform group-hover:scale-110">
              {sys.icon}
            </span>
            <span
              className={cn(
                'text-[11px] font-semibold leading-none',
                active ? 'text-primary' : 'text-foreground/80'
              )}
            >
              {sys.shortName}
            </span>
            <span className="text-[9px] text-muted-foreground leading-none">
              {sys.year}
            </span>
          </button>
        );
      })}
    </div>
  );
}
