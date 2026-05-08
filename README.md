# Campaign Tracker

PWA para acompanhar campanhas de D&D — personagens, XP e sessões, tudo salvo localmente no dispositivo.

## Funcionalidades

- **Campanhas** — crie e gerencie campanhas com nome, descrição, imagem de capa e status (ativa, inativa, encerrada)
- **Personagens** — adicione personagens com foto, XP inicial e acompanhe a progressão de nível automaticamente (D&D 5e)
- **Sessões** — registre sessões com data, XP total e presença; o XP é dividido automaticamente entre os participantes
- **Backup** — exporte e importe todos os dados como JSON; reset completo disponível nas configurações
- **Offline** — funciona sem internet após a primeira visita (service worker via Workbox)
- **Instalável** — pode ser instalado como app no celular ou desktop (PWA)

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | React 18 |
| Build | Vite 5 + TypeScript |
| Estilo | Tailwind CSS v4 |
| Roteamento | React Router v6 (HashRouter) |
| Banco local | Dexie.js (IndexedDB) |
| PWA | vite-plugin-pwa (Workbox) |
| Formulários | react-hook-form + Zod |
| Ícones | lucide-react |

## Desenvolvimento

```bash
npm install
npm run dev
```

O app estará disponível em `http://localhost:5173/campaign-tracker/`.

## Build

```bash
npm run build
```

O output vai para `dist/`. Inclui o service worker e o manifest gerados pelo Workbox.

## Deploy

O deploy é automático via GitHub Actions a cada push na branch `main`. O workflow em `.github/workflows/deploy.yml` faz o build e publica no GitHub Pages.

O app ficará disponível em `https://lucasbecker.github.io/campaign-tracker/`.

## Estrutura

```
src/
├── pages/          # CampaignsPage, CampaignPage, SettingsPage
├── components/     # Cards, XpProgressBar, InstallPrompt, Layout
│   └── modals/     # CampaignModal, CharacterModal, SessionModal, ConfirmDeathModal
├── hooks/          # useCampaigns, useCampaign, useCharacters, useSessions
└── lib/            # db.ts, actions.ts, xp.ts, export.ts
```

## Dados

Todos os dados ficam no IndexedDB do navegador — nenhuma informação é enviada para servidores externos. O backup JSON pode ser usado para migrar entre dispositivos ou navegadores.
