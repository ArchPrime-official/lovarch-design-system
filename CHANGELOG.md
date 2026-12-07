# Changelog

## v0.8.7 — 2026-12-07

### Fixed
- Lova animado: a **trava** a cada troca de clipe. Esperando o `ended` para dar o `play()` do próximo, o Lova ficava parado 83–167 ms em cada troca (contra 33 ms entre quadros), e no repouso a troca é a cada 3 s: era o «travando» da página inicial. Agora, `WARMUP_S` (0,25 s) antes do fim, o vídeo de trás toca escondido até apresentar um quadro e pausa, e a troca acontece no último quadro do clipe da frente, sem cortar nada dele. Medido no Chromium com os clipes v3: 33–50 ms em todas as trocas. Sem `requestVideoFrameCallback`, continua trocando no `ended`.
- Lova animado: a **sombra do chão** saía cortada reto na borda direita do quadro (o render a corta ali). O corpo ganhou uma máscara (`LOVA_BODY_MASK`) que a esfuma entre 89% e 99,5% da largura, só na faixa de baixo; nada do Lova passa de 88% nessa faixa.
- Lova animado: o **rostinho** (`LovaAvatar`, o chip «Peça ao Lova») encostava a boina no alto e cortava os lados, com o corpo cortado reto embaixo. O recorte (`LOVA_FACE_CROP`) passou de 0,48 para 0,56 do quadro, com a boina inteira, e o corpo some suave nos 30% de baixo (`LOVA_FACE_MASK`). No pensando, o rostinho tocava o Lova de vidro, que nesse tamanho vira uma mancha: agora o rostinho nunca usa os clipes de vidro (`faceManifest`) e, pensando, é o Lova sólido vivo (respira e pisca).

## v0.8.6 — 2026-10-30

### Fixed
- Lova animado: na passagem do rostinho **parado → animado** (o chat começando a pensar) a caixa ficava ~6 quadros vazia: até o 1º quadro o componente mostrava o pôster do estado NOVO (ex.: «pensando»), que ainda estava baixando. Agora mostra o pôster do primeiro clipe que vai tocar — o repouso da tela, que é a mesma imagem do parado e já está carregada (o player só corta no fim de um clipe, então o estado novo entra depois dele). O pôster de repouso fica sempre no DOM (escondido depois do 1º quadro).

## v0.8.5 — 2026-10-30

### Fixed
- Lova animado: o **pisca** na troca de clipe. Medido no staging: o vídeo que estava na tela recebia o PRÓXIMO clipe (`src` + `load()`) antes de o novo começar a tocar, e ficava visível sem imagem (`readyState 0`) por um quadro. Agora o controlador só carrega no vídeo que saiu depois de escondê-lo, e só troca de vídeo quando o novo já tem um quadro apresentado (`requestVideoFrameCallback`; sem ele, o `playing` com imagem; prazo de reserva `SWAP_FALLBACK_MS` = 150 ms). Um evento no meio da troca só replaneja.
- Lova animado: ao montar (e ao passar do rostinho parado para o animado) a caixa ficava vazia até o 1º quadro. Agora o pôster do estado fica no lugar até lá (`onReady`, `data-lova-pronto`), e o pôster de repouso fica pré-carregado para a volta ao parado.
- `LovaMascot` com renderizador (o Lova animado, quadro quadrado): a largura da caixa não muda mais com o estado — a proporção de cada arte parada (feliz é mais larga) fazia o Lova pular de lado a cada reação.

## v0.8.4 — 2026-10-24

### Fixed
- Lova animado: o pôster parado (rostinho em repouso, `prefers-reduced-motion`, `animated={false}`) saía como uma **fatia estreita do corpo** no chip de 24 px. Causa: o `<img>` era a própria caixa do quadro (50 px) e o preflight do Tailwind (`img { max-width: 100% }`) o espremia para a largura do pai (24×50). Agora a mídia — pôster ou vídeo — sempre enche uma caixa `<span>` quadrada (`data-lova-quadro`), com `max-width: none`; o vídeo ganhou o mesmo cinto.

## v0.8.3 — 2026-10-24

### Fixed
- Lova animado: o quadro do corpo (`bodyLayout`) é posicionado em **% da caixa** do `LovaMascot` (altura, topo e centro) em vez de px — segue o CSS de quem usa (a `LovaHome` encolhe o mascote no celular com classes; em px o Lova saía maior que a caixa). O `style` passado ao `LovaAnimated` agora pode trocar a largura/altura.

## v0.8.2 — 2026-10-24

### Changed
- Lova animado: o rostinho (`LovaAvatar`) em repouso (`idle`/`listening`) desenha o pôster parado do clipe em vez do vídeo — cada resposta do chat tem um rostinho e uma conversa longa teria dezenas de vídeos. Os rostinhos «vivos» (pensando, entregou, erro, trabalhando, precisa de você) continuam tocando. `FACE_STILL` exportado.
- O quadro do clipe que transborda a caixa do corpo não pega clique (`pointer-events-none`).

## v0.8.1 — 2026-10-24

### Changed
- Lova animado: o HEVC com alfa (Safari/iOS) vem em **.mp4** (`hvc1`) em vez de .mov — `videoKind()` devolve `"mp4"`. Medido no WebKit: alfa idêntico nos dois contêineres; o WebM VP9 toca no WebKit, mas sem o alfa. O MP4 é o tipo que o storage público aceita.

## v0.8.0 — 2026-10-24

### Added
- `/brand`: **Lova animado** — `LovaAnimated` (o mascote vivo em clipes do rig 3D do Blender, fundo transparente), a máquina de estados pura (`startPlayer`, `advance`, `dispatch`, `setScreen`: repouso que nunca para e pisca a cada 2–6 s, pensando translúcido, entregou, precisa de você com o cartãozinho, tímido, triste, e as formas por tela — compasso, casinha — sempre passando pela luz), o controlador de dois `<video>` que corta sem pulo (`LovaVideoController`), a escolha do formato pelo motor (WebM VP9 alfa × HEVC alfa para WebKit) e `createLovaClipRenderer`, que liga tudo isso no `LovaRendererContext` do `LovaMascot`/`LovaAvatar` sem mudar quem usa. `prefers-reduced-motion` = pôster parado; aba oculta = pausa; pré-carrega só o próximo clipe. Doc em `docs/lova-animado.md`.

## v0.7.0 — 2026-10-24

### Added
- `/brand`: `LovaMascot` (corpo inteiro) e `LovaAvatar` (rostinho 24–36 px) — o mascote do agente Lova, com os estados da interface (`idle`, `listening`, `thinking`/`working`, `delivered`, `happy`, `shy`, `sad`), as artes OFICIAIS recortadas com alfa em WebP (corpo 600 px ≤ 54 KB, rosto 128 px ≤ 9 KB, a luz da transição), movimento opcional com os keyframes do Claude Design (respira com escala uniforme ≤ 1,015, a luz pulsa trabalhando, pulinho feliz uma vez) parado com `prefers-reduced-motion`, `lovaArt()`, `lovaMotion()` e `LOVA_ASSETS`. API aberta para o Lova animado: estados `idle · listening · thinking · working · speaking · delivered · praised · error · needs_approval` (+ `happy · shy · sad`), `form` (`lova · compass · scale_ruler · house · helmet`) e renderizador trocável (`renderer` / `LovaRendererContext`). Doc em `docs/brand.md` e demo na seção «Marca».

## v0.6.4 — 2026-10-20

### Added
- `LevelBars` (`/primitives`): nível em barrinhas (1 de N) para comparar opções de relance — força de um modelo de IA (1 econômico · 2 potente · 3 ótimo · 4 excelente) e esforço (rápido · equilibrado · aprofundado). Tons `success`/`neutral`/`warning`/`content`/`accent`, tamanhos `sm`/`md`, `label` vira `role="img"` (sem `label` é decorativo). Nasceu para os seletores de modelo do Progetta, do ArchChat e dos plugins de CAD. Demo na seção «Identidade e números».

## v0.6.3 — 2026-10-11

### Fixed
- `cn` agora conhece a escala tipográfica do DS (`micro`, `caption`, `xs`, `dense`, `sm`… `hero`, `hero-lg`). O tailwind-merge padrão lia `text-caption`/`text-micro`/`text-dense`/`text-hero` como COR de texto e os descartava quando vinham junto de uma cor (`text-muted-foreground`, `text-accent-foreground`): desde a v0.6.0 o `Chip` `size="sm"`, o `Badge`, o `Eyebrow`, `FieldHint`/`FieldError`, o `Avatar` xs/sm e o `Text` nesses tamanhos saíam com a fonte herdada (16 px). Exporta `DS_FONT_SIZES` e `twMergeDs` para o app usar o mesmo merge.

## v0.6.2 — 2026-10-08

### Fixed
- `Modal`: o corpo (`ModalBody`) agora rola (`overflow-y-auto`). Antes ele encolhia (`min-h-0`) sem rolagem e o conteúdo longo vazava por baixo do rodapé — as últimas linhas de uma lista ficavam cobertas e inalcançáveis. Cabeçalho e rodapé ficam visíveis enquanto o corpo rola.

## v0.6.1 — 2026-10-01

**Movimento na documentação e na marca.**

### Added
- `/brand`: `LovarchMark3D` — o símbolo 3D animado do login (icosaedro em wireframe + hub dourado), promovido do app; `currentColor` nas linhas, `--accent` no hub, `speed`, pausa com a aba oculta e respeita `prefers-reduced-motion`. `LOVARCH_EMAIL_ANIMATIONS` (3 GIFs dos e-mails de módulo).
- `/effects/effects.css` (export `./effects/effects.css`): keyframes `glowDrift` e os efeitos "IA trabalhando" (`lv-prompt-enhancing`, `lv-enhance-icon-active`, `lv-enhance-btn-active`, `lv-text-sweep-overlay`), movidos do `index.css` da Lovarch.
- Effects: prop `contained` em ConstellationParticles/AmbientGlow/BackgroundEffects (ocupam o pai em vez da janela); `particleColor` e `forceOnMobile` nas partículas; partículas pausam com a aba oculta.
- Docs: seções **Movimento (ao vivo)**, **Loading e IA trabalhando**, **Efeitos, fundos, animados**, **Gráficos** e o bloco **Marca em movimento** (Mark3D, SymbolLoader, GIFs de e-mail). 16 seções no total.

## v0.6.0 — 2026-10-01

**Fundações, primitivos, marca e documentação viva — o DS deixa de ser "o loader".**

### Added
- `src/tokens/tokens.json` como FONTE DA VERDADE + `scripts/build-tokens.mjs` (gera `tokens.css`, `tokens.ts` para Vite/Node/Deno e `tailwind-tokens.ts`). Novos tokens: `content` (roxo), `chart-1..6`, `backdrop`, `line/line-soft/line-strong`, durações e easings nomeados, escala de z-index, famílias por papel, escala tipográfica `micro/caption/dense/hero/hero-lg`, `tracking-eyebrow`, `max-w-layout-*`.
- `/primitives` (subpath novo): Button (accent/xl/loading/icons), IconButton, Chip, Badge, IconBadge, Avatar+initials, Heading/Text/Eyebrow/PanelTitle/SectionLabel/Kpi/Mono, Card (card/surface/glass/selected/ghost), Divider, Field/Input/Textarea, Spinner, Skeleton, ProgressBar, Stat/StatGrid, EmptyState/ErrorState, Banner, Modal (bottom-sheet no mobile)+ModalFrame, DataTable+Table*.
- `/brand`: LovarchLogo reescrito (variant horizontal/icon/vertical/slogan/symbol/email · theme auto/light/dark · size/height · proporção real), `PoweredByLovarch`, `useLovarchTheme`, 8 PNGs novos (light/dark por variante), `LOVARCH_LOGO_ASSETS`, OG 1200×630 claro.
- `/docs`: `DsDocument` + 12 seções (cor, tipografia, espaço/forma/motion, ações, identidade, superfícies, formulário, feedback, overlay, padrões, marca, governança) — a mesma árvore alimenta a rota `/ds` da Lovarch e o HTML estático offline.
- `docs/primitives-a.md`, `docs/primitives-b.md`, `docs/brand.md`.

### Changed
- `--accent-foreground` dark `240 7% 94%` → `0 0% 100%` (texto sobre dourado é branco nos dois temas).
- `--warning` light `38 92% 50%` → `32 95% 44%` (contraste).
- `tokens.css` não usa mais ` base` (só variáveis; funciona em qualquer ordem e fora do Tailwind).
- `tailwind-preset.ts` deriva tudo de `tailwind-tokens.ts`.
- `package.json`: exports `./primitives`, `./tokens`, `./tokens/json`, `./docs`; peer `-ui/react-slot`.

### Consumer notes
- Lovarch: `main.tsx` importa `/lovarch-ds/tokens/tokens.css`; `tailwind.config.ts` usa o preset; `ui/button|card|input|textarea` re-exportam o DS. Card passa de `rounded-2xl border/60 bg-card/80 blur` para `rounded-xl border-line bg-card`.
- PrimeTeam: nada quebra (subpaths antigos intactos); adotar o preset quando migrar para light-first.

## v0.5.1 — 2026-06-12

### Changed

- **Package `name` aligned to `@archprime/lovarch-ds`** (era `@archprime/lovarch-design-system`).
  Ambos os consumidores (PrimeTeam e `ByPabloRuanL/lovarch`) já importavam via o alias Vite
  `@archprime/lovarch-ds` → `squads/lovarch-design-system/src`, então o rename não exigiu
  mudança de config em nenhum consumidor — apenas remove a divergência name↔chave de import.

## Unreleased — 2026-06-12

**Audit fixes (Fase 7 of `2026-06-12-squads-prd-audit-implementation-plan.md`).** No new
features — correctness, typecheck hygiene, repo-size and docs.

### Fixed

- **Root barrel name collision (critical).** `src/index.ts` re-exported `./blocks` and
  `./lp-blocks` with `export *`, so `Navbar`, `Footer`, `Faq` and `BeforeAfterCarousel`
  (present in both) became ambiguous and were silently dropped from the root barrel —
  `import { Faq } from "@archprime/lovarch-ds"` resolved to `undefined`. The CMS-block
  versions now keep the canonical root names; the LP versions are re-exported explicitly
  with an `Lp` prefix (`LpNavbar`, `LpFooter`, `LpFaq`, `LpBeforeAfterCarousel`). The
  `/lp-blocks` subpath is unchanged.
- **Typecheck now passes clean.** framer-motion v12 tightened `Transition` typings, leaving
  13 pre-existing `error TS` in `src/lib/motion.ts` and four blocks (`cta`/`hero`/
  `lead-form`/`pricing`) that spread `scaleOnTap`. Fixed by typing the easing tuples as
  `Easing` and pinning `scaleOnTap.transition.type` with `as const`. This unblocks the
  `typecheck` job in `.github/workflows/validate-templates.yml`.

### Changed

- **Assets compressed** (~3.2MB → ~0.9MB across the three): `og-image.png` 2.65MB → 1.48MB
  (1536×1024 → 1200×800, standard OG width), `logo-email.png` 768KB → 88KB (1536×652 →
  1024×434), `favicon.png` 488KB → 171KB (819×922 → 455×512). Dimension comments in
  `src/brand/assets.ts` updated accordingly. (sips resize only — pngquant unavailable.)
- **`bg-neutral-950` → `bg-[#09090B]`** (official DS V8 dark base) in the two remaining
  uses: `blocks/faq/index.tsx`, `lp-blocks/faq.tsx`.
- **README** — `/blocks` subpath row now says "13 block schemas" (was 9); documented the
  root-barrel `Lp`-alias collision; updated Roadmap (PNG compression done; added
  blocks↔lp-blocks core-extraction and placehold.co backlog items).
- `package-lock.json` version field synced 0.4.0 → 0.5.0 to match `package.json`.

### Follow-ups (not done here)

- Extract a shared core for the `blocks` ↔ `lp-blocks` duplicates (navbar/footer/faq/
  carousel) so fixes land once instead of twice.
- Replace the 7 `placehold.co` URLs in `templates/lp-v3.ts` / `templates/lp-premium.ts`
  with hosted Lovarch Storage assets once stable URLs exist (block schemas require
  absolute `.url()` values, so they stay on placehold.co until real assets are uploaded).

## v0.5.0 — 2026-06-12

**3 new CMS blocks: `ecosystem`, `stats`, `replaces` — parity with lovarch.com/lp-v3.**

Closes the block gap between the DS and the live lp-v3 layout. All three blocks follow the
established pattern (`schema.ts` + `index.tsx`, framer-motion, DS V8 tokens) and are registered
in `registry.ts` (`AnyBlockSchema` + `BLOCK_REGISTRY`).

`AnyBlockSchema` discriminated union: 10 → **13 types**.
`BLOCK_REGISTRY`: 10 → **13 entries**.

### Added

- **`blocks/ecosystem`** — N-phase flow section (designed for the 5 Lovarch phases:
  diagnose → create → communicate → manage → grow). Each phase has `label`, `title`,
  `description`, optional `icon`, and an optional `featureList`. Light/dark variants.
  - `src/blocks/ecosystem/schema.ts` — `EcosystemSchema` + `EcosystemPhaseSchema`
  - `src/blocks/ecosystem/index.tsx` — animated phase stepper with framer-motion stagger

- **`blocks/stats`** — metric grid (value + label pairs), 1–6 items. Useful for social-proof
  numbers above the fold ("1 200 architetti formati", "98% di soddisfazione", etc.).
  Light/dark variants.
  - `src/blocks/stats/schema.ts` — `StatsSchema` + `StatItemSchema`
  - `src/blocks/stats/index.tsx` — responsive CSS grid, animated counter on scroll

- **`blocks/replaces`** — tag cloud of tools/workflows the platform replaces, with an
  optional footer line (e.g. "Tutto in un'unica piattaforma"). Useful in comparison
  sections and sales pages.
  - `src/blocks/replaces/schema.ts` — `ReplacesSchema`
  - `src/blocks/replaces/index.tsx` — wrapping flex tag cloud, dark-only variant

### Changed

- `src/blocks/index.ts` — exports `EcosystemBlock`, `StatsBlock`, `ReplacesBlock`
- `src/blocks/registry.ts` — adds entries for `ecosystem`, `stats`, `replaces` to
  `BLOCK_REGISTRY` and extends `AnyBlockSchema` discriminated union

### Migration

Backwards-compatible. All existing pages with the previous 10 block types continue working
unchanged. New blocks are additive.

---

## v0.4.1 — 2026-05-04

**New block: `lead-form` — captura de lead nativa nas páginas CMS.**

Primeiro block do DS que produz side-effect (submit). Mantém-se agnóstico de backend: o submit handler é injetado pelo parent via `<LeadFormProvider value={{ submit }}>`. Sem provider, o block entra em modo preview (warning + erro suave). PrimeTeam vai usar isso para alimentar `cms-form-submit` (que reusa `form-submit` + `meta-attribution` + `meta-conversion-tracking`).

### Added
- `blocks/lead-form/schema.ts` — `LeadFormSchema` + `LeadFormFieldSchema` com 5 tipos (`text|email|phone|textarea|select`), validação leve (chave snake_case, max 12 fields)
- `blocks/lead-form/context.tsx` — `LeadFormProvider`, `useLeadFormContext`, tipos `LeadFormSubmitFn|Input|Result`
- `blocks/lead-form/index.tsx` — componente React com motion + Outfit + estados controlados, success message inline ou redirect, error display, anchor_id deep-link
- Registro no `BLOCK_REGISTRY` + export em `blocks/index.ts`

### Pattern
```tsx
<LeadFormProvider value={{ submit: async (input) => { /* call cms-form-submit */ } }}>
  <BlockRenderer block={leadFormBlock} />
</LeadFormProvider>
```

## v0.4.0 — 2026-05-04

**Brand subpath — official Lovarch logos, symbol and brand assets.**

Closes the gap where consumers (PrimeTeam, future ArchPrime.io) had to either copy logo PNGs into their own `/public/` folder or reference URLs hardcoded to `https://lovarch.com/...` (one of the 18 hotspots flagged in the upcoming `app.lovarch.com` migration). The DS now ships the brand assets directly so consumers stay in sync with a single bump.

### Added — `brand/` subpath (NEW)

```ts
import { LovarchLogo, LovarchSymbol } from "@archprime/lovarch-ds/brand";
import {
  LOVARCH_LOGO_HORIZONTAL_URL,
  LOVARCH_EMAIL_LOGO_URL,
  LOVARCH_OG_IMAGE_URL,
  LOVARCH_FAVICON_URL,
} from "@archprime/lovarch-ds/brand";
```

- **`<LovarchLogo />`** — official wordmark with three variants:
  - `variant="horizontal"` — full PNG (1920×248, white wordmark — pair with dark backgrounds)
  - `variant="symbol"` — inline SVG mark (theme-aware via `currentColor`, treeshake-friendly)
  - `variant="email"` — high-res PNG sized for email clients (1536×652)
- **`<LovarchSymbol />`** — standalone SVG of the geometric symbol (same geometry as the animated `LovarchSymbolLoader` from `/feedback`, but static). Use for favicons, watermarks, footer badges, anywhere you need the mark without the canvas runtime.
- **Asset URL constants** — for use outside JSX (meta tags, OG image, server-side templates):
  - `LOVARCH_LOGO_HORIZONTAL_URL` — 1920×248 transparent white PNG
  - `LOVARCH_EMAIL_LOGO_URL` — 1536×652 transparent PNG
  - `LOVARCH_OG_IMAGE_URL` — 1536×1024 Open Graph image
  - `LOVARCH_FAVICON_URL` — 819×922 PNG (generate ICO/16/32/192/512 from this)

### Added — `brand/assets/*` direct file access

For consumers that need to reference asset paths in non-bundled contexts (Vercel rewrites, static HTML, Deno edge functions with bundling), the package exports the raw files via `@archprime/lovarch-ds/brand/assets/*`.

### Why this matters

Removes 4+ hardcoded `https://lovarch.com/brand/...` and `https://lovarch.com/email/...` references from consumer code. Also provides the static SVG symbol that `LovarchSymbolLoader` (animated, canvas-based) couldn't satisfy for use cases like email signatures, OG images, and PDF exports where runtime canvas is not available.

### Migration

Backwards-compatible. Existing consumers continue working with v0.3.x APIs unchanged. New brand subpath is additive.

### Known gaps (deferred to v0.4.x)

- No light-theme variant of the horizontal wordmark — the SVG `<LovarchSymbol />` covers theme-awareness via `currentColor`, but the horizontal PNG is white-only. If a dark-on-light wordmark is needed, request via issue.
- PNGs not optimized — `~3.9MB` total across 4 files. Consumer's bundler will hash and serve, but a future pass should compress (especially `og-image.png` at 2.6MB).
- No SVG version of the horizontal wordmark (would require recreating the typography in SVG paths).

## v0.3.1 — 2026-05-04

**Fix template field names + add CI validation script.**

The 3 templates shipped in v0.3.0 used stale field names (`features`/`title`/`subtitle` for feature-grid; `subtitle` for cta; lowercase icons) that failed Zod validation against the canonical schemas. Consumers couldn't use them — `AnyBlockSchema.parse(template.blocks[i])` would reject every feature-grid. PrimeTeam (v0.3.0 consumer) had to ship a parallel `templates.ts` inline with corrected field names; this release re-aligns the DS templates so the inline copy can be removed.

### Fixed
- `LP_PREMIUM_TEMPLATE`, `LP_V3_TEMPLATE`, `LANDING_CLASSIC_TEMPLATE` now use canonical schema names:
  - feature-grid: `features` → `items`, `title` → `heading`, `subtitle` → `subheading`, plus required `variant` field
  - cta: `subtitle` → `body`, `cta: {label,href,variant}` → `button: {label,href}` + `variant` enum
  - footer: required `logoAlt` field added
  - faq: required `anchorId` field added
  - before-after-carousel: required `anchorId` field added
  - feature-grid icons: lowercase (`sparkles`) → PascalCase (`Sparkles`) per `ICON_ALLOWLIST` enum

### Added
- `scripts/validate-templates.ts` — runs `AnyBlockSchema.parse()` against every block of every template, exits non-zero on any failure with a per-error path/message summary
- `npm run validate:templates` script
- `tsx` + `zod` as devDependencies (needed to actually run the validation)
- GitHub Actions workflow `.github/workflows/validate-templates.yml` — runs on every PR and push to main, blocks merges with broken templates

### Why this matters
Templates that fail backend Zod can't be used to seed CMS pages — admin clicks "Use template" → backend returns 400. The CI script makes that catastrophic regression impossible going forward.

## v0.3.0 — 2026-05-03

**4 new CMS blocks + templates registry.**

Closes the gap to "PrimeTeam can create any landing page through the CMS admin" — the renderer now supports navbar, footer, FAQ and before-after carousel as Zod-typed CMS blocks. Plus a new `templates/` registry with 3 ready-to-use page templates (lp-premium / lp-v3 / landing-classic).

### Added — 4 new CMS blocks

Each follows the same `<name>/{schema.ts, index.tsx}` pattern as existing blocks (Hero/CTA/FeatureGrid/Testimonials/Pricing).

- **`navbar`** — sticky header with logo, links, login + CTA. Anchor-based navigation (`href="#features"`) so it's static-renderable. Light/dark variants.
- **`footer`** — minimal footer with logo + links + copyright. Light/dark variants.
- **`faq`** — accordion with stagger reveal, `whitespace-pre-line` answer support. Light/dark variants.
- **`before-after-carousel`** — section wrapper around drag-slider with title/badge/CTA. Light/dark variants.

`AnyBlockSchema` discriminated union: 5 → **9 types**.
`BLOCK_REGISTRY`: 5 → **9 entries**.

### Added — `templates/` subpath (NEW)

Pre-populated `AnyBlock[]` arrays for "create page from template":

- **`LP_PREMIUM_TEMPLATE`** — full marketing landing (8 blocks: navbar → hero → features → before-after → pricing → testimonials → faq → footer). Italian defaults. Models `lovarch.com/lp`.
- **`LP_V3_TEMPLATE`** — modern minimalist (6 blocks, dark variant). Models `lovarch.com/lp-v3`.
- **`LANDING_CLASSIC_TEMPLATE`** — quick promo (4 blocks: hero → features → cta → footer). Models `lovarch.com/landing`.

```ts
import { TEMPLATES, getTemplate, listTemplates } from "@archprime/lovarch-ds/templates";

const tpl = getTemplate("lp-premium");
// → { id, display_name, description, blocks, default_target_domain, default_locale }

await db.from("cms_pages").insert({
  slug: "promo-2026",
  target_domain: tpl.default_target_domain,
  locale: tpl.default_locale,
  blocks: tpl.blocks,
});
```

Image URLs in templates are placeholders pointing to `https://placehold.co` — admin replaces with real assets after creation.

### Migration

Backwards-compatible. Existing pages with the 5 v0.1.0 blocks keep working unchanged. New pages can mix-and-match all 9 block types.

The 4 new block types map 1:1 to the components in `lp-blocks/` subpath (v0.2.0). The `lp-blocks/` versions remain available for non-CMS use cases (e.g. statically-coded landing pages).

---

## v0.2.0 — 2026-05-03

**Component expansion + landing-page composite blocks.**

Lifts the 14-component gap flagged in v0.1.0 and adds 7 LP-level building blocks so PrimeTeam (and any consumer) can replicate the look-and-feel of `lovarch.com/lp` without duplicating code.

### Added — `feedback/` subpath
- `LovarchSymbolLoader` — neural-network loading animation (DS V8 mandatory loader)
- `GlassCard` — glassmorphism card with `backdrop-filter` blur
- `LovarchAlert` — alert with 4 variants (info/warning/success/error), Radix-free

### Added — `charts/` subpath
- `LovarchBarList` — horizontal bar ranking
- `LovarchProgressCircle` — circular progress indicator
- `LovarchTracker` — activity tracker grid

### Added — `animated/` subpath
- `NumberTicker` — spring-animated counter
- `AnimatedList` + `AnimatedListItem` — staggered reveal lists
- `ShimmerButton` — premium CTA with shimmer sweep
- `DotPattern` + `GridPattern` — subtle decorative SVG patterns

### Added — `effects/` subpath
- `ConstellationParticles` — fixed canvas with linked particles (mobile + reduced-motion safe)
- `AmbientGlow` — gold/neutral radial glow blobs
- `BackgroundEffects` — gradient + architectural grid + noise composite

### Added — `lp-blocks/` subpath (NEW — content-agnostic LP sections)
- `Navbar` — sticky header with logo, links, login + CTA. `extraSlot` for LanguageSelector.
- `Footer` — minimal footer with optional `renderLink` override for react-router.
- `Faq` — accordion with stagger reveal, `light`/`dark` variants.
- `BeforeAfterSlider` — drag handle to reveal `after` over `before` (touch + mouse).
- `BeforeAfterCarousel` — section wrapper around the slider with title/badge/CTA.
- `EmailModal` — Radix Dialog lead capture (email + name + phone). Headless validation, override hook available.
- `EnterpriseModal` — Radix Dialog + Radix Select B2B form (role + team_size + needs). Consumer wires `onSubmit` to its API.

All `lp-blocks/*` accept all texts as props — i18n stays in the consumer.

### Added — peerDependencies
- `class-variance-authority` ^0.7.0 (used by `LovarchAlert`)
- `@radix-ui/react-dialog` ^1.1.0 (used by `EmailModal`, `EnterpriseModal`)
- `@radix-ui/react-select` ^2.1.0 (used by `EnterpriseModal`)

### Changed
- `src/index.ts` now re-exports every subpath for convenience (subpath imports remain preferred for tree-shaking).
- `src/components/index.ts` is no longer empty — re-exports from `feedback/`, `charts/`, `animated/`, `effects/`, `lp-blocks/` for backwards compatibility.

### Migration

Consumers that previously imported these from their own `src/components/ui/...` paths can now switch to:

```ts
// Before
import { LovarchSymbolLoader } from "@/components/ui/lovarch-loader";
import { GlassCard } from "@/components/ui/glass-card";
import { LovarchBarList } from "@/components/ui/charts";
import { NumberTicker } from "@/components/ui/animated";
import { ConstellationParticles } from "@/components/ui/constellation-particles";

// After (v0.2.0)
import { LovarchSymbolLoader, GlassCard } from "@archprime/lovarch-ds/feedback";
import { LovarchBarList } from "@archprime/lovarch-ds/charts";
import { NumberTicker } from "@archprime/lovarch-ds/animated";
import { ConstellationParticles } from "@archprime/lovarch-ds/effects";
```

The local files can then be deleted from each consumer.

---

## v0.1.1 — 2026-05-03

**Visual polish for light mode contrast.**

### Changed
- `FeatureGrid` cards: `border-foreground/10 + ring-1 ring-foreground/5 + shadow-sm + hover -translate-y-0.5`. Hover border `foreground/20`. Fixes near-invisibility in warm-white-on-warm-white light mode.
- `Testimonials` cards: same border/ring treatment, hover lift.
- `Pricing` non-highlighted tiers: same border/ring treatment, hover lift. Highlighted tier now `ring-2 ring-accent/40 -translate-y-1` for stronger emphasis.

## v0.1.0 — 2026-05-03

**Initial release for CMS Fase 0.**

### Added
- Tokens (light + dark): ~70 CSS vars from Lovarch DS V8.
- Fonts: Playfair Display, Outfit, DM Sans, Inter, JetBrains Mono.
- Motion lib: stagger, fadeInUp, fadeInScale, slideInRight, scaleOnTap, hoverLift, scrollReveal, listItem.
- `cn` helper (clsx + tailwind-merge).
- Icon allowlist (80 Lucide icons curated).
- Tailwind preset with colors, fonts, shadows, keyframes.
- 5 CMS blocks with Zod schemas + React components: **Hero**, **CTA**, **FeatureGrid**, **Testimonials**, **Pricing**.
- `AnyBlockSchema` discriminated union for editor validation.
- `BlockRenderer` component for renderers consuming JSON blocks.

### Known gaps (deferred to v0.2.x)
- 13 shared components (LovarchSymbolLoader, GlassCard, ConstellationParticles, AmbientGlow, LovarchAlert, BackgroundEffects, charts/*, animated/*) not yet extracted — consumers continue importing them from their local `src/components/ui/` paths.
- No Vite library build / dts output yet — submodule is consumed via direct source import.
