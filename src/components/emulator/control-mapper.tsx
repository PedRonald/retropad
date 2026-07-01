'use client';

import { useEffect, useState } from 'react';
import {
  type GameButton,
  type KeyMap,
  DEFAULT_KEYMAP,
  keyDisplayName,
} from '@/lib/systems';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Keyboard, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface ControlMapperProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentMap: KeyMap;
  onChange: (map: KeyMap) => void;
}

const BUTTONS: { id: GameButton; label: string; group: string }[] = [
  { id: 'up', label: 'Cima', group: 'D-Pad' },
  { id: 'down', label: 'Baixo', group: 'D-Pad' },
  { id: 'left', label: 'Esquerda', group: 'D-Pad' },
  { id: 'right', label: 'Direita', group: 'D-Pad' },
  { id: 'a', label: 'A', group: 'Ação' },
  { id: 'b', label: 'B', group: 'Ação' },
  { id: 'x', label: 'X', group: 'Ação' },
  { id: 'y', label: 'Y', group: 'Ação' },
  { id: 'l', label: 'L', group: 'Ombro' },
  { id: 'r', label: 'R', group: 'Ombro' },
  { id: 'start', label: 'Start', group: 'Sistema' },
  { id: 'select', label: 'Select', group: 'Sistema' },
];

function MapperBody({
  currentMap,
  onChange,
}: {
  currentMap: KeyMap;
  onChange: (map: KeyMap) => void;
}) {
  const [map, setMap] = useState<KeyMap>(currentMap);
  const [waitingFor, setWaitingFor] = useState<GameButton | null>(null);
  const { toast } = useToast();

  // Captura tecla quando esperando
  useEffect(() => {
    if (!waitingFor) return;
    const handler = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const newMap = { ...map };
      Object.keys(newMap).forEach((k) => {
        if (newMap[k] === waitingFor) delete newMap[k];
      });
      newMap[e.key] = waitingFor;
      setMap(newMap);
      setWaitingFor(null);
      onChange(newMap);
      toast({
        title: 'Tecla atualizada',
        description: `${waitingFor.toUpperCase()} → ${keyDisplayName(e.key)}`,
      });
    };
    window.addEventListener('keydown', handler, { capture: true });
    return () =>
      window.removeEventListener('keydown', handler, { capture: true } as EventListenerOptions);
  }, [waitingFor, map, onChange, toast]);

  const findKeyForButton = (btn: GameButton): string | undefined =>
    Object.keys(map).find((k) => map[k] === btn);

  const reset = () => {
    setMap(DEFAULT_KEYMAP);
    onChange(DEFAULT_KEYMAP);
    toast({ title: 'Mapeamento restaurado para o padrão' });
  };

  const groups = [...new Set(BUTTONS.map((b) => b.group))];

  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <div key={g} className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {g}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {BUTTONS.filter((b) => b.group === g).map((btn) => {
              const key = findKeyForButton(btn.id);
              const isWaiting = waitingFor === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => setWaitingFor(btn.id)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md border p-2.5 text-left transition-all',
                    isWaiting
                      ? 'border-primary bg-primary/10 glow-accent'
                      : 'border-border bg-card/40 hover:bg-card'
                  )}
                >
                  <span className="text-xs font-medium">{btn.label}</span>
                  <kbd
                    className={cn(
                      'min-w-[2rem] rounded px-2 py-1 text-center font-mono text-[11px] font-semibold',
                      isWaiting
                        ? 'bg-primary text-primary-foreground animate-pulse'
                        : 'bg-muted text-foreground'
                    )}
                  >
                    {isWaiting ? '…' : key ? keyDisplayName(key) : '—'}
                  </kbd>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex justify-between pt-2">
        <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5">
          <RotateCcw className="h-3.5 w-3.5" />
          Restaurar padrão
        </Button>
      </div>
    </div>
  );
}

export function ControlMapper({
  open,
  onOpenChange,
  currentMap,
  onChange,
}: ControlMapperProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-4 w-4" />
            Remapear Controles
          </DialogTitle>
          <DialogDescription>
            Clique em uma tecla e depois pressione a tecla desejada no teclado.
            O mapeamento fica salvo no seu navegador.
          </DialogDescription>
        </DialogHeader>

        {/* key={open} força remount quando o dialog abre, garantindo estado fresco */}
        {open && (
          <MapperBody
            key="mapper-body"
            currentMap={currentMap}
            onChange={onChange}
          />
        )}

        <div className="flex justify-end pt-2">
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Concluído
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
