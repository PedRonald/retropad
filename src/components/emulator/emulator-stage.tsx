'use client';

import { useEffect, useRef, useState } from 'react';
import { useEmulator } from '@/hooks/use-emulator';
import type { RomRecord } from '@/lib/idb';
import { getSystem } from '@/lib/systems';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  RotateCcw,
  FastForward,
  Camera,
  Save,
  FolderOpen,
  X,
  Loader2,
} from 'lucide-react';

interface EmulatorStageProps {
  rom: RomRecord | null;
  onClose: () => void;
  onSaveState?: () => void;
  onLoadState?: () => void;
  onScreenshot?: () => void;
}

export function EmulatorStage({
  rom,
  onClose,
  onSaveState,
  onLoadState,
  onScreenshot,
}: EmulatorStageProps) {
  const {
    containerRef,
    state,
    loadRom,
    cleanup,
    toggleFastForward,
    toggleMute,
    togglePause,
    restart,
  } = useEmulator();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Carrega a ROM quando muda
  useEffect(() => {
    if (!rom) return;
    const sys = getSystem(rom.system);
    if (!sys) return;

    // Cria blob URL a partir dos dados da ROM
    const blob = new Blob([rom.data], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);

    loadRom(url, sys);

    return () => {
      URL.revokeObjectURL(url);
      cleanup();
    };
     
  }, [rom?.id]);

  // Fullscreen state listener
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      stageRef.current?.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  // Welcome / Empty state
  if (!rom) {
    return (
      <div
        ref={stageRef}
        className="relative flex aspect-[4/3] w-full max-w-4xl items-center justify-center overflow-hidden rounded-xl border border-border bg-gradient-to-br from-card/40 to-background bg-grid"
      >
        <div className="flex flex-col items-center gap-4 px-6 text-center">
          <div className="text-6xl opacity-60 animate-pulse">🎮</div>
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-gradient-accent">RetroPad</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Selecione uma ROM da biblioteca à esquerda ou envie uma nova ROM
              para começar a jogar. Tudo roda localmente no seu navegador.
            </p>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">↑↓←→</kbd>
              <span>D-Pad</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">Z</kbd>
              <span>Botão A</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">X</kbd>
              <span>Botão B</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd>
              <span>Start</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sys = getSystem(rom.system);

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Stage / canvas */}
      <div
        ref={stageRef}
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-black shadow-2xl"
      >
        {/* Container onde o EmulatorJS injeta o canvas */}
        <div
          id="ejs-container"
          ref={containerRef}
          className="ejs-container h-full w-full"
        />

        {/* Loading overlay */}
        {state.status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 backdrop-blur-sm">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Carregando {sys?.shortName}…
            </p>
            <p className="max-w-xs text-center text-[10px] text-muted-foreground/60">
              Baixando core {sys?.core} (pode demorar na primeira vez)
            </p>
          </div>
        )}

        {/* Error overlay */}
        {state.status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/90 p-6 text-center">
            <X className="h-8 w-8 text-destructive" />
            <p className="text-sm text-foreground">{state.error}</p>
            <Button variant="outline" size="sm" onClick={onClose}>
              Voltar
            </Button>
          </div>
        )}

        {/* Top status bar */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1 text-[10px] backdrop-blur-sm">
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              state.status === 'ready'
                ? 'bg-emerald-400 pulse-accent'
                : state.status === 'loading'
                  ? 'bg-amber-400'
                  : 'bg-muted'
            )}
          />
          <span className="text-white/80">
            {sys?.shortName} · {rom.title}
          </span>
          {state.fastForward && <span className="text-amber-400">· 2x</span>}
        </div>

        {/* Top right actions — aparecem no hover */}
        <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 bg-black/40 text-white hover:bg-black/60 hover:text-white"
            onClick={toggleFullscreen}
            title="Tela cheia"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 bg-black/40 text-white hover:bg-black/60 hover:text-white"
            onClick={onClose}
            title="Fechar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card/40 p-2">
        <Button
          variant={state.paused ? 'default' : 'outline'}
          size="sm"
          onClick={togglePause}
          disabled={state.status !== 'ready'}
          className="gap-1.5"
        >
          {state.paused ? (
            <>
              <Play className="h-3.5 w-3.5" /> Continuar
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5" /> Pausar
            </>
          )}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={restart}
          disabled={state.status !== 'ready'}
          className="gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </Button>

        <Button
          variant={state.fastForward ? 'default' : 'outline'}
          size="sm"
          onClick={toggleFastForward}
          disabled={state.status !== 'ready'}
          className="gap-1.5"
        >
          <FastForward className="h-3.5 w-3.5" /> 2x
        </Button>

        <Button
          variant={state.muted ? 'default' : 'outline'}
          size="sm"
          onClick={toggleMute}
          disabled={state.status !== 'ready'}
          className="gap-1.5"
        >
          {state.muted ? (
            <>
              <VolumeX className="h-3.5 w-3.5" /> Mudo
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5" /> Som
            </>
          )}
        </Button>

        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onSaveState}
            disabled={state.status !== 'ready'}
            className="gap-1.5"
          >
            <Save className="h-3.5 w-3.5" /> Salvar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onLoadState}
            disabled={state.status !== 'ready'}
            className="gap-1.5"
          >
            <FolderOpen className="h-3.5 w-3.5" /> Carregar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onScreenshot}
            disabled={state.status !== 'ready'}
            className="gap-1.5"
          >
            <Camera className="h-3.5 w-3.5" /> Screenshot
          </Button>
        </div>
      </div>
    </div>
  );
}
