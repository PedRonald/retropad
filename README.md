# RetroPad 🎮

Emulador de consoles retrô que roda 100% no navegador. Sem instalar nada. Suas ROMs e save states ficam salvos localmente (IndexedDB) — nada vai pra servidor.

## Sistemas suportados

- NES, SNES, Game Boy, Game Boy Color, Game Boy Advance
- Sega Genesis / Mega Drive
- Nintendo 64, Nintendo DS
- Sony PlayStation (PSX)

## Funcionalidades

- 📚 **Biblioteca offline** — ROMs persistem no navegador via IndexedDB
- 💾 **9 slots de save state por jogo** com thumbnail
- 📸 **Screenshot** do frame atual
- ⏩ **Fast-forward 2x**, pause, mute, restart
- ⌨️ **Remapeamento de teclado** (salvo no navegador)
- 📱 **Controles touch** automáticos em mobile
- 🖥️ **Tela cheia**
- 🎨 **Visual dark gamer** estilo Steam Deck

## Como usar

1. Acesse a URL publicada (ex: `https://seuuser.github.io/retropad/`)
2. Clique em **"Enviar ROM"** e escolha o arquivo (`.nes`, `.smc`, `.gba`, etc.)
3. Clique na ROM na biblioteca para começar a jogar
4. Use **setas + Z (A) + X (B) + Enter (Start)** no teclado, ou touch em mobile

### Sobre ROMs

Por questões de direitos autorais, **nenhuma ROM é distribuída** junto com o RetroPad. Você deve fornecer as suas (de jogos que possui) ou buscar **homebrew de domínio público** em:

- [pdroms.de](https://www.pdroms.de)
- [itch.io/homebrew](https://itch.io/games/free/tag-homebrew)

## Stack técnica

- **Framework:** Next.js 16 (App Router) com TypeScript
- **UI:** Tailwind CSS 4 + shadcn/ui + Lucide icons
- **Emulador:** [EmulatorJS](https://emulatorjs.org) (via CDN, cores libretro em WebAssembly)
- **Persistência:** IndexedDB nativo do navegador
- **Tema:** Dark gamer com accent âmbar/laranja

## Desenvolvimento local

```bash
bun install
bun run dev
```

Acesse `http://localhost:3000`

## Deploy no GitHub Pages

O projeto já vem configurado com workflow do GitHub Actions que faz deploy automático toda vez que você faz push pra `main`.

### Passo a passo

1. **Crie um repositório no GitHub** com nome `retropad` (ou outro nome qualquer).

2. **Faça push do código:**

   ```bash
   git init
   git add .
   git commit -m "Initial commit: RetroPad"
   git branch -M main
   git remote add origin https://github.com/SEU_USER/retropad.git
   git push -u origin main
   ```

3. **Configure o GitHub Pages** no seu repositório:
   - Vá em **Settings → Pages**
   - Em **Source**, selecione **GitHub Actions** (não "Deploy from a branch")

4. **Acompanhe o deploy:**
   - Vá na aba **Actions**
   - Verá um workflow "Deploy to GitHub Pages" rodando
   - Em ~2 minutos estará pronto

5. **Acesse seu app:**
   - URL: `https://SEU_USER.github.io/retropad/`

### Mudando o nome do repositório

Se você criar o repo com outro nome (ex: `meu-emulador`), o workflow ajusta automaticamente o `basePath`. A URL final será `https://SEU_USER.github.io/meu-emulador/`.

### Build local pra testar o export

```bash
NEXT_PUBLIC_BASE_PATH=/retropad bun run build:export
# Gera a pasta ./out com HTML/CSS/JS estático
# Você pode abrir com: npx serve out
```

## Estrutura do projeto

```
src/
├── app/
│   ├── layout.tsx          # Root layout, metadata, fontes
│   ├── page.tsx            # Página principal (orquestra todos componentes)
│   └── globals.css         # Tema dark gamer (CSS variables)
├── components/
│   ├── emulator/
│   │   ├── header-bar.tsx       # Topbar com logo + upload
│   │   ├── system-selector.tsx  # Grid 9 sistemas
│   │   ├── rom-library.tsx      # Lista de ROMs no IndexedDB
│   │   ├── emulator-stage.tsx   # Canvas + controles
│   │   ├── touch-controls.tsx   # D-pad mobile
│   │   ├── save-state-manager.tsx  # Modal 9 slots
│   │   └── control-mapper.tsx   # Remapear teclado
│   └── ui/                 # shadcn/ui components
├── hooks/
│   ├── use-emulator.ts     # Hook EmulatorJS (loadRom, save, screenshot)
│   └── use-rom-library.ts  # CRUD ROMs no IndexedDB
└── lib/
    ├── idb.ts              # Wrapper IndexedDB (roms, saveStates, settings)
    └── systems.ts          # Config 9 sistemas + keymap libretro
```

## Avisos importantes

- **PSX/N64** podem exigir arquivos de BIOS específicos para alguns jogos (EmulatorJS tenta baixar automaticamente quando disponíveis)
- **Performance** N64 e PSX é pesada — recomendado desktop com aceleração HW
- **Privacidade:** absolutamente nada é coletado. Tudo roda localmente.

## Licença

MIT — use, modifique e distribua à vontade.

## Créditos

- [EmulatorJS](https://emulatorjs.org) — projeto open source que torna emuladores libretro executáveis no browser
- Cores libretro: fceumm, snes9x, gambatte, mgba, genesis_plus_gx, mupen64plus_next, melonds, mednafen_psx_hw
