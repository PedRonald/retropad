'use client';

import { useEffect, useRef } from 'react';
import { type GameButton } from '@/lib/systems';
import { cn } from '@/lib/utils';

interface TouchControlsProps {
  onPress: (btn: GameButton, pressed: boolean) => void;
  visible: boolean;
}

/**
 * D-pad + action buttons overlay para mobile.
 * Visível apenas em dispositivos touch.
 */
export function TouchControls({ onPress, visible }: TouchControlsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Helper: liga pointer events a um botão específico
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const buttons = el.querySelectorAll<HTMLElement>('[data-btn]');

    const handlers: Array<{
      el: HTMLElement;
      type: string;
      fn: (e: Event) => void;
    }> = [];

    buttons.forEach((btn) => {
      const key = btn.dataset.btn as GameButton;
      if (!key) return;

      const down = (e: Event) => {
        e.preventDefault();
        btn.dataset.active = '1';
        btn.classList.add('active');
        onPress(key, true);
      };
      const up = (e: Event) => {
        e.preventDefault();
        btn.dataset.active = '0';
        btn.classList.remove('active');
        onPress(key, false);
      };

      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);

      handlers.push(
        { el: btn, type: 'pointerdown', fn: down },
        { el: btn, type: 'pointerup', fn: up },
        { el: btn, type: 'pointerleave', fn: up },
        { el: btn, type: 'pointercancel', fn: up }
      );
    });

    return () => {
      handlers.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    };
  }, [onPress, visible]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between gap-4 p-4 pb-6 md:hidden"
      style={{ touchAction: 'none' }}
    >
      {/* D-Pad */}
      <div className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-0.5 rounded-xl bg-black/40 p-1.5 backdrop-blur-sm">
        <div />
        <TouchBtn data-btn="up" className="rounded-t-md">▲</TouchBtn>
        <div />
        <TouchBtn data-btn="left" className="rounded-l-md">◀</TouchBtn>
        <div className="flex items-center justify-center bg-white/5">
          <div className="h-2 w-2 rounded-full bg-white/20" />
        </div>
        <TouchBtn data-btn="right" className="rounded-r-md">▶</TouchBtn>
        <div />
        <TouchBtn data-btn="down" className="rounded-b-md">▼</TouchBtn>
        <div />
      </div>

      {/* Action buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        {/* Start / Select */}
        <div className="flex gap-2">
          <TouchBtn
            data-btn="select"
            className="h-9 w-16 rounded-full bg-white/10 text-[10px] font-semibold"
          >
            SELECT
          </TouchBtn>
          <TouchBtn
            data-btn="start"
            className="h-9 w-16 rounded-full bg-white/10 text-[10px] font-semibold"
          >
            START
          </TouchBtn>
        </div>

        {/* A / B */}
        <div className="flex items-end gap-3">
          <TouchBtn
            data-btn="b"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-sky-500/80 to-sky-700/80 text-lg font-bold shadow-lg ring-2 ring-white/20"
          >
            B
          </TouchBtn>
          <TouchBtn
            data-btn="a"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-500/80 to-orange-700/80 text-lg font-bold shadow-lg ring-2 ring-white/20"
          >
            A
          </TouchBtn>
        </div>
      </div>
    </div>
  );
}

function TouchBtn({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex select-none items-center justify-center bg-white/10 text-white',
        'transition-transform active:scale-90 active:bg-primary',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
