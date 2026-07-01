'use client';

import { useEffect, useState } from 'react';
import {
  type SaveStateRecord,
  getSaveStatesForRom,
  putSaveState,
  deleteSaveState,
  genId,
} from '@/lib/idb';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Trash2, Save, Upload, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface SaveStateManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  romId: string | null;
  // Função que retorna o save state atual do emulador
  getCurrentState: () => Promise<ArrayBuffer | null>;
  // Função que carrega um save state no emulador
  loadState: (state: ArrayBuffer) => void;
  // Screenshot atual para usar como thumbnail
  getThumbnail?: () => string | null;
}

const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function SaveStateManager({
  open,
  onOpenChange,
  romId,
  getCurrentState,
  loadState,
  getThumbnail,
}: SaveStateManagerProps) {
  const [slots, setSlots] = useState<SaveStateRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [busySlot, setBusySlot] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!open || !romId) return;
    setLoading(true);
    getSaveStatesForRom(romId)
      .then((ss) => setSlots(ss))
      .finally(() => setLoading(false));
  }, [open, romId]);

  const getSlot = (n: number) => slots.find((s) => s.slot === n);

  const handleSave = async (slot: number) => {
    if (!romId) return;
    setBusySlot(slot);
    try {
      const state = await getCurrentState();
      if (!state) {
        toast({
          title: 'Erro ao salvar',
          description: 'Emulador não está pronto.',
          variant: 'destructive',
        });
        return;
      }
      const thumbnail = getThumbnail?.();
      const record: SaveStateRecord = {
        id: `${romId}_${slot}`,
        romId,
        slot,
        savedAt: Date.now(),
        thumbnail,
        state,
      };
      await putSaveState(record);
      const ss = await getSaveStatesForRom(romId);
      setSlots(ss);
      toast({
        title: `Slot ${slot} salvo`,
        description: 'Estado do jogo foi salvo com sucesso.',
      });
    } catch (err) {
      toast({
        title: 'Erro ao salvar',
        description: err instanceof Error ? err.message : 'Falha desconhecida',
        variant: 'destructive',
      });
    } finally {
      setBusySlot(null);
    }
  };

  const handleLoad = (slot: number) => {
    const s = getSlot(slot);
    if (!s) return;
    try {
      loadState(s.state);
      toast({
        title: `Slot ${slot} carregado`,
        description: 'Estado restaurado com sucesso.',
      });
      onOpenChange(false);
    } catch (err) {
      toast({
        title: 'Erro ao carregar',
        description: err instanceof Error ? err.message : 'Falha desconhecida',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (slot: number) => {
    const s = getSlot(slot);
    if (!s || !romId) return;
    setBusySlot(slot);
    try {
      await deleteSaveState(s.id);
      const ss = await getSaveStatesForRom(romId);
      setSlots(ss);
      toast({ title: `Slot ${slot} excluído` });
    } finally {
      setBusySlot(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Save States</DialogTitle>
          <DialogDescription>
            Salde e carregue até 9 estados diferentes do jogo. Tudo é
            armazenado localmente no seu navegador.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3">
          {SLOTS.map((n) => {
            const slot = getSlot(n);
            return (
              <div
                key={n}
                className={cn(
                  'flex flex-col gap-2 rounded-lg border p-3 transition-colors',
                  slot
                    ? 'border-primary/30 bg-primary/5'
                    : 'border-border bg-card/40'
                )}
              >
                {/* Thumbnail */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-black">
                  {slot?.thumbnail ? (
                     
                    <img
                      src={slot.thumbnail}
                      alt={`Slot ${n}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                      {busySlot === n ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <span>Vazio</span>
                      )}
                    </div>
                  )}
                  <div className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    #{n}
                  </div>
                </div>

                {/* Info */}
                <div className="text-[10px] text-muted-foreground">
                  {slot
                    ? new Date(slot.savedAt).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Sem dados'}
                </div>

                {/* Actions */}
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 flex-1 gap-1 text-[11px]"
                    onClick={() => handleSave(n)}
                    disabled={busySlot === n}
                  >
                    <Save className="h-3 w-3" /> Salvar
                  </Button>
                  {slot && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => handleLoad(n)}
                        title="Carregar"
                      >
                        <Upload className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(n)}
                        title="Excluir"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando save states…
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// evita warning de import não usado
export { genId };
