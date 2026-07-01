'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  type RomRecord,
  getAllRoms,
  putRom,
  deleteRom as idbDeleteRom,
  touchRom,
  getRom,
} from '@/lib/idb';
import {
  type SystemId,
  detectSystemFromFilename,
} from '@/lib/systems';
import { genId } from '@/lib/idb';

export interface RomLibraryState {
  roms: RomRecord[];
  loading: boolean;
  error?: string;
}

export function useRomLibrary() {
  const [state, setState] = useState<RomLibraryState>({
    roms: [],
    loading: true,
  });

  const refresh = useCallback(async () => {
    try {
      const roms = await getAllRoms();
      // Ordena por lastPlayedAt desc, depois addedAt desc
      roms.sort((a, b) => {
        const aTime = a.lastPlayedAt || a.addedAt;
        const bTime = b.lastPlayedAt || b.addedAt;
        return bTime - aTime;
      });
      setState({ roms, loading: false });
    } catch (err) {
      setState({
        roms: [],
        loading: false,
        error: err instanceof Error ? err.message : 'Falha ao carregar ROMs',
      });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addRom = useCallback(
    async (file: File, systemOverride?: SystemId): Promise<RomRecord | null> => {
      const system = systemOverride
        ? systemOverride
        : detectSystemFromFilename(file.name)?.id;

      if (!system) {
        setState((s) => ({
          ...s,
          error: 'Não foi possível detectar o sistema pela extensão do arquivo.',
        }));
        return null;
      }

      try {
        const buf = await file.arrayBuffer();
        const title = file.name.replace(/\.[^.]+$/, '');
        const rom: RomRecord = {
          id: genId(),
          name: file.name,
          title,
          system,
          size: file.size,
          addedAt: Date.now(),
          playCount: 0,
          data: buf,
        };
        await putRom(rom);
        await refresh();
        return rom;
      } catch (err) {
        setState((s) => ({
          ...s,
          error: err instanceof Error ? err.message : 'Falha ao salvar ROM',
        }));
        return null;
      }
    },
    [refresh]
  );

  const removeRom = useCallback(
    async (id: string) => {
      await idbDeleteRom(id);
      await refresh();
    },
    [refresh]
  );

  const playRom = useCallback(async (id: string): Promise<RomRecord | null> => {
    const rom = await getRom(id);
    if (!rom) return null;
    await touchRom(id);
    await refresh();
    return rom;
  }, [refresh]);

  return {
    roms: state.roms,
    loading: state.loading,
    error: state.error,
    refresh,
    addRom,
    removeRom,
    playRom,
  };
}
