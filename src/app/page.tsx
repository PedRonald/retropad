'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { HeaderBar } from '@/components/emulator/header-bar';
import { SystemSelector } from '@/components/emulator/system-selector';
import { RomLibrary } from '@/components/emulator/rom-library';
import { EmulatorStage } from '@/components/emulator/emulator-stage';
import { TouchControls } from '@/components/emulator/touch-controls';
import { SaveStateManager } from '@/components/emulator/save-state-manager';
import { ControlMapper } from '@/components/emulator/control-mapper';
import { useRomLibrary } from '@/hooks/use-rom-library';
import { useEmulator } from '@/hooks/use-emulator';
import {
  type SystemId,
  type KeyMap,
  type GameButton,
  DEFAULT_KEYMAP,
  getSystem,
} from '@/lib/systems';
import { type RomRecord, getSetting, setSetting } from '@/lib/idb';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { HardDrive, Info, Settings2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  /* ---------- State ---------- */
  const [selectedSystem, setSelectedSystem] = useState<SystemId | undefined>();
  const [activeRom, setActiveRom] = useState<RomRecord | null>(null);
  const [saveStateOpen, setSaveStateOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [keymap, setKeymap] = useState<KeyMap>(DEFAULT_KEYMAP);
  const [deleteTarget, setDeleteTarget] = useState<RomRecord | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{ usage: number; quota: number } | null>(null);
  const { toast } = useToast();
  const {
    roms,
    loading: romsLoading,
    addRom,
    removeRom,
    playRom,
  } = useRomLibrary();

  // Pegamos a instância do emulador para usar nas ações de save/load/screenshot
  const {
    saveState: getEmulatorState,
    loadState: loadEmulatorState,
    screenshot: getEmulatorScreenshot,
    pressButton,
    setKeymap: applyKeymap,
  } = useEmulator();

  /* ---------- Init: carrega keymap salvo ---------- */
  useEffect(() => {
    let cancelled = false;
    getSetting<KeyMap>('keymap').then((saved) => {
      if (!cancelled && saved) {
        setKeymap(saved);
        applyKeymap(saved);
      }
    });
    // Detecta touch — faz só depois do mount para evitar hydration mismatch
    const raf = requestAnimationFrame(() => {
      setIsTouchDevice(
        'ontouchstart' in window || navigator.maxTouchPoints > 0
      );
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [applyKeymap]);

  // Atualiza info de storage
  useEffect(() => {
    if (navigator.storage?.estimate) {
      navigator.storage.estimate().then((est) => {
        setStorageInfo({
          usage: est.usage || 0,
          quota: est.quota || 0,
        });
      });
    }
  }, [roms]);

  /* ---------- Handlers ---------- */
  const handleUploadRom = useCallback(
    async (file: File) => {
      const rom = await addRom(file, selectedSystem);
      if (rom) {
        toast({
          title: 'ROM adicionada',
          description: `${rom.title} · ${getSystem(rom.system)?.shortName}`,
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Falha ao adicionar ROM',
          description:
            'Verifique a extensão do arquivo ou selecione um sistema antes.',
        });
      }
    },
    [addRom, selectedSystem, toast]
  );

  const handlePlayRom = useCallback(
    async (rom: RomRecord) => {
      const fresh = await playRom(rom.id);
      if (fresh) {
        setActiveRom(fresh);
        // atualiza sistema selecionado para casar com a ROM
        setSelectedSystem(fresh.system as SystemId);
      }
    },
    [playRom]
  );

  const handleDeleteRom = useCallback(
    async (rom: RomRecord) => {
      await removeRom(rom.id);
      if (activeRom?.id === rom.id) setActiveRom(null);
      setDeleteTarget(null);
      toast({ title: 'ROM excluída', description: rom.title });
    },
    [removeRom, activeRom, toast]
  );

  const handleCloseGame = useCallback(() => {
    setActiveRom(null);
  }, []);

  const handleSaveState = useCallback(() => {
    if (!activeRom) return;
    setSaveStateOpen(true);
  }, [activeRom]);

  const handleLoadState = useCallback(() => {
    if (!activeRom) return;
    setSaveStateOpen(true);
  }, [activeRom]);

  const handleScreenshot = useCallback(() => {
    const dataUrl = getEmulatorScreenshot();
    if (!dataUrl) {
      toast({
        variant: 'destructive',
        title: 'Falha no screenshot',
        description: 'Emulador ainda não está pronto.',
      });
      return;
    }
    // Baixa a imagem
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${activeRom?.title || 'screenshot'}-${Date.now()}.png`;
    link.click();
    toast({ title: 'Screenshot salvo' });
  }, [getEmulatorScreenshot, activeRom, toast]);

  const handleKeymapChange = useCallback(
    (newMap: KeyMap) => {
      setKeymap(newMap);
      applyKeymap(newMap);
      setSetting('keymap', newMap);
    },
    [applyKeymap]
  );

  const handleTouchPress = useCallback(
    (btn: GameButton, pressed: boolean) => {
      pressButton(btn, pressed);
    },
    [pressButton]
  );

  /* ---------- Derived ---------- */
  const filteredRoms = useMemo(
    () => (selectedSystem ? roms.filter((r) => r.system === selectedSystem) : roms),
    [roms, selectedSystem]
  );

  const storagePercent = storageInfo
    ? Math.min(100, (storageInfo.usage / (storageInfo.quota || 1)) * 100)
    : 0;

  /* ---------- Render ---------- */
  return (
    <div className="min-h-screen bg-background bg-grid">
      <HeaderBar
        onUploadRom={handleUploadRom}
        onOpenControls={() => setControlsOpen(true)}
        romCount={roms.length}
      />

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 p-4 md:grid-cols-[320px_1fr] md:p-6">
        {/* Sidebar */}
        <aside className="space-y-4 md:sticky md:top-[4.5rem] md:self-start">
          {/* Systems */}
          <section className="rounded-xl border border-border bg-card/40 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Sistemas
              </h2>
              {selectedSystem && (
                <button
                  className="text-[10px] text-primary hover:underline"
                  onClick={() => setSelectedSystem(undefined)}
                >
                  limpar
                </button>
              )}
            </div>
            <SystemSelector value={selectedSystem} onChange={setSelectedSystem} />
            {selectedSystem && (
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                {getSystem(selectedSystem)?.description}
              </p>
            )}
          </section>

          {/* Library */}
          <section className="rounded-xl border border-border bg-card/40 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Biblioteca
              </h2>
              {filteredRoms.length > 0 && (
                <span className="text-[10px] text-muted-foreground">
                  {filteredRoms.length}{' '}
                  {filteredRoms.length === 1 ? 'jogo' : 'jogos'}
                </span>
              )}
            </div>
            <RomLibrary
              roms={roms}
              loading={romsLoading}
              filterSystem={selectedSystem}
              activeRomId={activeRom?.id}
              onPlay={handlePlayRom}
              onDelete={(rom) => setDeleteTarget(rom)}
            />
          </section>

          {/* Storage info */}
          {storageInfo && (
            <section className="rounded-xl border border-border bg-card/40 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <HardDrive className="h-3 w-3" />
                Armazenamento
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary/60 transition-all"
                  style={{ width: `${storagePercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-muted-foreground">
                {(storageInfo.usage / 1024 / 1024).toFixed(1)} MB usados ·{' '}
                {(storageInfo.quota / 1024 / 1024).toFixed(0)} MB disponíveis
              </p>
            </section>
          )}

          {/* About / Help */}
          <section className="rounded-xl border border-border bg-card/40 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Info className="h-3 w-3" />
              Sobre
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              RetroPad roda tudo localmente no seu navegador. Suas ROMs e save
              states nunca saem do dispositivo. Powered by{' '}
              <a
                href="https://emulatorjs.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                EmulatorJS
              </a>
              .
            </p>
          </section>
        </aside>

        {/* Main stage */}
        <main className="flex flex-col items-center justify-start gap-4">
          <EmulatorStage
            rom={activeRom}
            onClose={handleCloseGame}
            onSaveState={handleSaveState}
            onLoadState={handleLoadState}
            onScreenshot={handleScreenshot}
          />
        </main>
      </div>

      {/* Mobile controls */}
      <TouchControls
        onPress={handleTouchPress}
        visible={!!activeRom && isTouchDevice}
      />

      {/* Save State Dialog */}
      <SaveStateManager
        open={saveStateOpen}
        onOpenChange={setSaveStateOpen}
        romId={activeRom?.id || null}
        getCurrentState={async () => {
          const state = await getEmulatorState();
          return state;
        }}
        loadState={(s) => loadEmulatorState(s)}
        getThumbnail={() => getEmulatorScreenshot()}
      />

      {/* Control Mapper Dialog */}
      <ControlMapper
        open={controlsOpen}
        onOpenChange={setControlsOpen}
        currentMap={keymap}
        onChange={handleKeymapChange}
      />

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir ROM?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação irá remover permanentemente{' '}
              <strong className="text-foreground">{deleteTarget?.title}</strong>{' '}
              e todos os save states associados do seu navegador. Não poderá ser
              desfeito.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && handleDeleteRom(deleteTarget)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
