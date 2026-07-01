'use client';

import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Gamepad2, Keyboard } from 'lucide-react';

interface HeaderBarProps {
  onUploadRom: (file: File) => void;
  onOpenControls: () => void;
  romCount: number;
}

export function HeaderBar({ onUploadRom, onOpenControls, romCount }: HeaderBarProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-orange-600 shadow-lg shadow-primary/30">
          <Gamepad2 className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-sm font-bold tracking-tight">RetroPad</span>
          <span className="text-[10px] text-muted-foreground">
            {romCount > 0 ? `${romCount} ROMs na biblioteca` : 'Emulador no navegador'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept=".nes,.sfc,.smc,.gba,.gbc,.gb,.gen,.smd,.md,.bin,.n64,.z64,.v64,.nds,.cue,.iso,.chd,.zip"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onUploadRom(f);
            e.target.value = '';
          }}
        />
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Enviar ROM</span>
          <span className="sm:hidden">ROM</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onOpenControls}
          title="Remapear controles"
        >
          <Keyboard className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
