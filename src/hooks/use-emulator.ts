'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { SystemDef, KeyMap, GameButton } from '@/lib/systems';
import { DEFAULT_KEYMAP, LIBRETRO_BUTTON_MAP } from '@/lib/systems';

// ----------------------------------------------------------------
// Tipos mínimos para a API do EmulatorJS exposta em runtime
// ----------------------------------------------------------------
interface EJSGameManager {
  press: (player: number, button: number) => void;
  release: (player: number, button: number) => void;
  getState?: () => Uint8Array;
  setState?: (state: Uint8Array) => void;
  screenshot?: () => string;
  getCurrentState?: () => Uint8Array;
  saveState?: () => Uint8Array | null;
  loadState?: (state: Uint8Array) => void;
  toggleFastForward?: (on: boolean) => void;
  setFastForward?: (on: boolean) => void;
  setVolume?: (vol: number) => void;
  toggleMute?: () => void;
  restart?: () => void;
}

interface EJSEmulator {
  gameManager?: EJSGameManager;
  toggleMute?: () => void;
  restart?: () => void;
  saveState?: () => void;
  loadState?: () => void;
  isPaused?: () => boolean;
  pause?: () => void;
  resume?: () => void;
  toggleFastForward?: (on: boolean) => void;
  setFastForward?: (on: boolean) => void;
  screenshot?: () => string;
  getFileNames?: () => string[];
  getCore?: () => string;
  canvas?: HTMLCanvasElement;
}

declare global {
  interface Window {
    EJS_player?: string;
    EJS_gameUrl?: string;
    EJS_core?: string;
    EJS_pathtodata?: string;
    EJS_startOnLoaded?: boolean;
    EJS_color?: string;
    EJS_backgroundColor?: string;
    EJS_alignStartButton?: string;
    EJS_startButtonName?: string;
    EJS_DEBUG_XX?: boolean;
    EJS_loadStateURL?: string;
    EJS_emulator?: EJSEmulator;
    EJS_onGameStart?: () => void;
    EJS_onLoadState?: () => void;
    EJS_onSaveState?: () => void;
  }
}

export interface EmulatorState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  fastForward: boolean;
  muted: boolean;
  paused: boolean;
  error?: string;
}

export function useEmulator() {
  const [state, setState] = useState<EmulatorState>({
    status: 'idle',
    fastForward: false,
    muted: false,
    paused: false,
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  const keymapRef = useRef<KeyMap>(DEFAULT_KEYMAP);

  /* ---------- Carregar script EmulatorJS ---------- */
  const loadRom = useCallback(
    async (
      romUrl: string,
      system: SystemDef,
      options?: {
        onReady?: () => void;
        saveStateUrl?: string;
      }
    ) => {
      if (!containerRef.current) {
        console.error('[useEmulator] containerRef não está pronto');
        return;
      }

      setState((s) => ({ ...s, status: 'loading', error: undefined }));

      // Limpa container
      containerRef.current.innerHTML = '';
      containerRef.current.style.width = '100%';
      containerRef.current.style.height = '100%';

      // Remove script anterior se houver
      const existing = document.getElementById('ejs-loader-script');
      if (existing) existing.remove();

      // Configura globals do EmulatorJS
      window.EJS_player = '#' + containerRef.current.id;
      window.EJS_gameUrl = romUrl;
      window.EJS_core = system.core;
      window.EJS_pathtodata = 'https://cdn.emulatorjs.org/stable/data/';
      window.EJS_startOnLoaded = true;
      window.EJS_color = '#ff8a3d';
      window.EJS_backgroundColor = '#0a0a0f';
      window.EJS_alignStartButton = 'center';
      window.EJS_startButtonName = '▶ Iniciar Jogo';
      window.EJS_DEBUG_XX = false;

      if (options?.saveStateUrl) {
        window.EJS_loadStateURL = options.saveStateUrl;
      }

      // Callbacks
      window.EJS_onGameStart = () => {
        setState((s) => ({ ...s, status: 'ready' }));
        options?.onReady?.();
      };

      // Carrega loader.js
      const script = document.createElement('script');
      script.id = 'ejs-loader-script';
      script.src = 'https://cdn.emulatorjs.org/stable/data/loader.js';
      script.async = true;
      script.onerror = () => {
        setState((s) => ({
          ...s,
          status: 'error',
          error: 'Não foi possível carregar o emulador. Verifique sua internet.',
        }));
      };
      scriptRef.current = script;
      document.body.appendChild(script);
    },
    []
  );

  /* ---------- Ações ---------- */
  const saveState = useCallback(async (): Promise<ArrayBuffer | null> => {
    const emu = window.EJS_emulator;
    if (!emu?.gameManager) return null;
    try {
      // EmulatorJS expõe saveState em gameManager
      const state = emu.gameManager.getState?.();
      if (state) {
        return state.buffer.slice(state.byteOffset, state.byteOffset + state.byteLength);
      }
    } catch (err) {
      console.error('[useEmulator] saveState falhou', err);
    }
    return null;
  }, []);

  const loadState = useCallback((state: ArrayBuffer) => {
    const emu = window.EJS_emulator;
    if (!emu?.gameManager?.setState) return;
    try {
      emu.gameManager.setState(new Uint8Array(state));
    } catch (err) {
      console.error('[useEmulator] loadState falhou', err);
    }
  }, []);

  const screenshot = useCallback((): string | null => {
    const emu = window.EJS_emulator;
    if (!emu?.gameManager?.screenshot) return null;
    try {
      return emu.gameManager.screenshot();
    } catch (err) {
      console.error('[useEmulator] screenshot falhou', err);
      return null;
    }
  }, []);

  const toggleFastForward = useCallback(() => {
    const emu = window.EJS_emulator;
    if (!emu) return;
    setState((s) => {
      const next = !s.fastForward;
      emu.setFastForward?.(next);
      emu.toggleFastForward?.(next);
      return { ...s, fastForward: next };
    });
  }, []);

  const toggleMute = useCallback(() => {
    const emu = window.EJS_emulator;
    if (!emu) return;
    setState((s) => {
      const next = !s.muted;
      emu.toggleMute?.();
      return { ...s, muted: next };
    });
  }, []);

  const togglePause = useCallback(() => {
    const emu = window.EJS_emulator;
    if (!emu) return;
    setState((s) => {
      const next = !s.paused;
      if (next) emu.pause?.();
      else emu.resume?.();
      return { ...s, paused: next };
    });
  }, []);

  const restart = useCallback(() => {
    window.EJS_emulator?.restart?.();
  }, []);

  const pressButton = useCallback((btn: GameButton, pressed: boolean) => {
    const emu = window.EJS_emulator;
    if (!emu?.gameManager) return;
    const code = LIBRETRO_BUTTON_MAP[btn];
    if (code == null) return;
    if (pressed) emu.gameManager.press(1, code);
    else emu.gameManager.release(1, code);
  }, []);

  /* ---------- Keyboard handling ---------- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const btn = keymapRef.current[e.key];
      if (btn) {
        e.preventDefault();
        pressButton(btn, true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const btn = keymapRef.current[e.key];
      if (btn) {
        e.preventDefault();
        pressButton(btn, false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [pressButton]);

  const setKeymap = useCallback((map: KeyMap) => {
    keymapRef.current = map;
  }, []);

  /* ---------- Cleanup ---------- */
  const cleanup = useCallback(() => {
    const existing = document.getElementById('ejs-loader-script');
    if (existing) existing.remove();
    if (containerRef.current) containerRef.current.innerHTML = '';
    window.EJS_emulator = undefined;
    setState({
      status: 'idle',
      fastForward: false,
      muted: false,
      paused: false,
    });
  }, []);

  useEffect(() => {
    return () => {
      const existing = document.getElementById('ejs-loader-script');
      if (existing) existing.remove();
    };
  }, []);

  return {
    containerRef,
    state,
    loadRom,
    saveState,
    loadState,
    screenshot,
    toggleFastForward,
    toggleMute,
    togglePause,
    restart,
    pressButton,
    setKeymap,
    cleanup,
    keymapRef,
  };
}
