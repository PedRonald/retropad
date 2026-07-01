/**
 * Definições dos sistemas suportados pelo RetroPad via EmulatorJS
 *
 * Cada sistema mapeia:
 *  - core EmulatorJS (libretro)
 *  - extensões de arquivo aceitas
 *  - ícone (emoji) e metadados visuais
 *  - mapeamento de botões padrão para teclado
 */

export type SystemId =
  | 'nes'
  | 'snes'
  | 'gb'
  | 'gbc'
  | 'gba'
  | 'genesis'
  | 'n64'
  | 'nds'
  | 'psx';

export interface SystemDef {
  id: SystemId;
  name: string;
  shortName: string;
  manufacturer: string;
  year: number;
  icon: string;
  color: string;             // tailwind gradient pair
  core: string;              // libretro core id
  extensions: string[];
  description: string;
}

export const SYSTEMS: SystemDef[] = [
  {
    id: 'nes',
    name: 'Nintendo Entertainment System',
    shortName: 'NES',
    manufacturer: 'Nintendo',
    year: 1985,
    icon: '🎮',
    color: 'from-red-500/20 to-orange-500/20',
    core: 'fceumm',
    extensions: ['nes', 'unf', 'unif', 'nez', 'axrom', 'zip'],
    description: '8-bit, Famicom. Clássicos como Super Mario, Zelda, Mega Man.',
  },
  {
    id: 'snes',
    name: 'Super Nintendo',
    shortName: 'SNES',
    manufacturer: 'Nintendo',
    year: 1990,
    icon: '🕹️',
    color: 'from-purple-500/20 to-pink-500/20',
    core: 'snes9x',
    extensions: ['smc', 'sfc', 'swc', 'fig', 'bs', 'zip'],
    description: '16-bit. Chrono Trigger, FF VI, Super Metroid, Donkey Kong Country.',
  },
  {
    id: 'gb',
    name: 'Game Boy',
    shortName: 'GB',
    manufacturer: 'Nintendo',
    year: 1989,
    icon: '🟩',
    color: 'from-green-500/20 to-emerald-500/20',
    core: 'gambatte',
    extensions: ['gb', 'dmg', 'zip'],
    description: 'Handheld 4 tons de cinza. Tetris, Pokémon Red/Blue.',
  },
  {
    id: 'gbc',
    name: 'Game Boy Color',
    shortName: 'GBC',
    manufacturer: 'Nintendo',
    year: 1998,
    icon: '👾',
    color: 'from-teal-500/20 to-cyan-500/20',
    core: 'gambatte',
    extensions: ['gbc', 'zip'],
    description: 'Handheld colorida. Zelda Oracle, Wario Land 3.',
  },
  {
    id: 'gba',
    name: 'Game Boy Advance',
    shortName: 'GBA',
    manufacturer: 'Nintendo',
    year: 2001,
    icon: '📱',
    color: 'from-indigo-500/20 to-violet-500/20',
    core: 'mgba',
    extensions: ['gba', 'agb', 'zip'],
    description: '32-bit handheld. Metroid Fusion, Golden Sun, Fire Emblem.',
  },
  {
    id: 'genesis',
    name: 'Sega Genesis / Mega Drive',
    shortName: 'Genesis',
    manufacturer: 'Sega',
    year: 1988,
    icon: '🦔',
    color: 'from-blue-500/20 to-sky-500/20',
    core: 'genesis_plus_gx',
    extensions: ['gen', 'smd', 'md', 'bin', 'sms', 'gg', '68k', 'sg', 'zip'],
    description: '16-bit Sega. Sonic, Streets of Rage, Phantasy Star.',
  },
  {
    id: 'n64',
    name: 'Nintendo 64',
    shortName: 'N64',
    manufacturer: 'Nintendo',
    year: 1996,
    icon: '👽',
    color: 'from-amber-500/20 to-yellow-500/20',
    core: 'mupen64plus_next',
    extensions: ['n64', 'z64', 'v64', 'nds', 'zip'],
    description: '64-bit 3D. Mario 64, Zelda OoT, GoldenEye.',
  },
  {
    id: 'nds',
    name: 'Nintendo DS',
    shortName: 'NDS',
    manufacturer: 'Nintendo',
    year: 2004,
    icon: '📗',
    color: 'from-rose-500/20 to-red-500/20',
    core: 'melonds',
    extensions: ['nds', 'ids', 'app', 'zip'],
    description: 'Dual-screen handheld. Mario Kart DS, Pokémon HGSS.',
  },
  {
    id: 'psx',
    name: 'Sony PlayStation',
    shortName: 'PSX',
    manufacturer: 'Sony',
    year: 1994,
    icon: '💿',
    color: 'from-slate-500/20 to-zinc-500/20',
    core: 'mednafen_psx_hw',
    extensions: ['cue', 'iso', 'chd', 'm3u', 'pbp', 'zip'],
    description: '32-bit CD. FF VII, MGS, Symphony of the Night.',
  },
];

export function getSystem(id: SystemId | string): SystemDef | undefined {
  return SYSTEMS.find((s) => s.id === id);
}

export function detectSystemFromFilename(filename: string): SystemDef | undefined {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (!ext) return undefined;
  return SYSTEMS.find((s) => s.extensions.includes(ext));
}

/* ----------------------------------------------------------------
   Keyboard mapping (default — pode ser remapeado pelo usuário)
   ---------------------------------------------------------------- */

export type GameButton =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'a'
  | 'b'
  | 'x'
  | 'y'
  | 'l'
  | 'r'
  | 'start'
  | 'select';

// Mapeamento libretro padrão (RETRO_DEVICE_ID_JOYPAD_*)
export const LIBRETRO_BUTTON_MAP: Record<GameButton, number> = {
  up: 0x10,        // RETRO_DEVICE_ID_JOYPAD_UP
  down: 0x20,
  left: 0x40,
  right: 0x80,
  a: 0x01,         // RETRO_DEVICE_ID_JOYPAD_A
  b: 0x02,         // RETRO_DEVICE_ID_JOYPAD_B
  x: 0x03,         // RETRO_DEVICE_ID_JOYPAD_X
  y: 0x04,         // RETRO_DEVICE_ID_JOYPAD_Y
  l: 0x05,
  r: 0x06,
  start: 0x08,
  select: 0x07,
};

export type KeyMap = Record<string, GameButton>;

export const DEFAULT_KEYMAP: KeyMap = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  z: 'a',
  x: 'b',
  a: 'x',
  s: 'y',
  q: 'l',
  w: 'r',
  Enter: 'start',
  Shift: 'select',
};

export const KEY_DISPLAY_NAMES: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Enter: 'Enter',
  Shift: 'Shift',
  Control: 'Ctrl',
  Alt: 'Alt',
  Tab: 'Tab',
  Escape: 'Esc',
  ' ': 'Espaço',
};

export function keyDisplayName(code: string): string {
  return KEY_DISPLAY_NAMES[code] || code.toUpperCase();
}
