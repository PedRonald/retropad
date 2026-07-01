'use client';

import { useMemo } from 'react';
import type { RomRecord } from '@/lib/idb';
import { getSystem } from '@/lib/systems';
import { cn } from '@/lib/utils';
import { Trash2, Play, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface RomLibraryProps {
  roms: RomRecord[];
  loading: boolean;
  filterSystem?: string;
  activeRomId?: string;
  onPlay: (rom: RomRecord) => void;
  onDelete: (rom: RomRecord) => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function timeAgo(ts?: number): string {
  if (!ts) return 'nunca';
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `${minutes}min atrás`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h atrás`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d atrás`;
  const months = Math.floor(days / 30);
  return `${months}mês atrás`;
}

export function RomLibrary({
  roms,
  loading,
  filterSystem,
  activeRomId,
  onPlay,
  onDelete,
}: RomLibraryProps) {
  const filtered = useMemo(() => {
    if (!filterSystem) return roms;
    return roms.filter((r) => r.system === filterSystem);
  }, [roms, filterSystem]);

  if (loading) {
    return (
      <div className="space-y-2 px-1">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 rounded-lg bg-muted/30 animate-pulse"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="px-2 py-6 text-center">
        <div className="text-3xl mb-2 opacity-50">📁</div>
        <p className="text-xs text-muted-foreground">
          {roms.length === 0
            ? 'Nenhuma ROM ainda. Envie sua primeira ROM acima.'
            : 'Nenhuma ROM para este sistema.'}
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="max-h-[calc(100vh-380px)] pr-2">
      <div className="space-y-1.5 px-1">
        {filtered.map((rom) => {
          const sys = getSystem(rom.system);
          const active = rom.id === activeRomId;
          return (
            <div
              key={rom.id}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg border p-2.5 transition-all',
                active
                  ? 'border-primary bg-primary/10'
                  : 'border-transparent bg-card/40 hover:bg-card hover:border-border'
              )}
            >
              {/* Cover / Icon */}
              <div
                className={cn(
                  'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-xl',
                  sys?.color || 'from-muted to-muted'
                )}
              >
                {rom.coverUrl ? (
                   
                  <img
                    src={rom.coverUrl}
                    alt={rom.title}
                    className="h-full w-full rounded-md object-cover"
                  />
                ) : (
                  <span>{sys?.icon || '🎮'}</span>
                )}
              </div>

              {/* Info */}
              <button
                onClick={() => onPlay(rom)}
                className="flex flex-1 flex-col items-start text-left"
              >
                <span
                  className={cn(
                    'truncate text-sm font-medium',
                    active ? 'text-primary' : 'text-foreground'
                  )}
                >
                  {rom.title}
                </span>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span>{sys?.shortName}</span>
                  <span>·</span>
                  <span>{formatSize(rom.size)}</span>
                  {rom.playCount > 0 && (
                    <>
                      <span>·</span>
                      <span>{rom.playCount}x</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 text-[9px] text-muted-foreground/70">
                  <Clock className="h-2.5 w-2.5" />
                  <span>{timeAgo(rom.lastPlayedAt)}</span>
                </div>
              </button>

              {/* Actions */}
              <div className="flex shrink-0 flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => onPlay(rom)}
                  title="Jogar"
                >
                  <Play className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(rom);
                  }}
                  title="Excluir"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
