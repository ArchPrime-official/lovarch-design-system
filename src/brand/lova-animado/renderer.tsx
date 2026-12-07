/**
 * O Lova animado no lugar do estático, sem tocar em quem usa `LovaMascot`/`LovaAvatar`:
 *
 *   const renderer = useMemo(() => createLovaClipRenderer({ manifest, baseUrl: "/lova" }), [manifest]);
 *   <LovaRendererContext.Provider value={renderer}> … telas do Lova … </LovaRendererContext.Provider>
 *
 * - `variant="body"`: o Lova fica com a MESMA altura da arte estática (pés no fundo da caixa); o quadro do clipe é
 *   maior que ele (pulo, braços para cima, as formas) e transborda a caixa para cima e para os lados, sem cortar —
 *   e sem pegar clique (`pointer-events-none`): quem recebe o toque é a caixa de quem usa.
 * - `variant="face"`: o rostinho (boina, rosto e a pinta) recortado do clipe pequeno — pisca e respira também.
 *   O rostinho é sempre o Lova (as formas por tela são do corpo) e sempre SÓLIDO: o pensando de vidro, nesse tamanho,
 *   vira uma mancha (07/12/2026) — no rostinho, pensando é o Lova vivo (respira e pisca). O recorte deixa folga em
 *   volta da boina e o corpo some suave embaixo, em vez de um corte reto.
 * - O corpo tem a sombra do chão esfumada antes da borda direita do quadro: o render a corta reto ali.
 * - `animated={false}` no corpo → o pôster parado do estado.
 * - O rostinho em repouso (`idle`/`listening`) é o PÔSTER parado (a mesma arte dos clipes): cada resposta do chat tem um,
 *   e uma conversa longa teria dezenas de vídeos tocando. Os rostinhos «vivos» (pensando, entregou, erro, trabalhando,
 *   precisa de você…) tocam o clipe.
 */
import type { CSSProperties } from "react";
import type { LovaForm, LovaRenderer, LovaRenderProps, LovaState } from "../LovaMascot";
import { LovaAnimated } from "./LovaAnimated";
import type { LovaFrame, LovaInstrument, LovaManifest, LovaPlayerEvent, LovaScreen } from "./maquina";

export interface LovaClipRendererOptions {
  manifest: LovaManifest;
  /** Onde estão os arquivos (`<base>/<versão>/<256|640>/<clipe>.webm|.mp4|.png`). */
  baseUrl: string;
}

/** A forma do LovaMascot → a tela do player (que decide a forma). */
export const LOVA_FORM_SCREEN: Record<LovaForm, LovaScreen> = {
  lova: "home",
  compass: "progetta",
  house: "render",
  scale_ruler: "orcamento",
  helmet: "obra",
};

export const LOVA_FORM_INSTRUMENT: Record<LovaForm, LovaInstrument | null> = {
  lova: null,
  compass: "compass",
  house: "house",
  scale_ruler: "ruler",
  helmet: "helmet",
};

/** O estado do LovaMascot → evento do player (as expressões diretas viram a reação correspondente). */
export function mascotEvent(state: LovaState): LovaPlayerEvent {
  switch (state) {
    case "happy": return "celebrating";
    case "shy": return "praised";
    case "sad": return "error";
    default: return state;
  }
}

const QUADRO_PADRAO: LovaFrame = { top: 0.2006, feet: 0.8685, left: 0.2401, right: 0.7601, cx: 0.5001 };
/**
 * O rostinho no quadro: um quadrado com a boina inteira e folga dos lados (medido nos clipes v3: boina a partir de
 * 0,195 do alto, cabeça entre 0,267 e 0,731). O 0,48 de antes encostava a boina no alto e cortava os lados.
 */
export const LOVA_FACE_CROP = { cx: 0.5, cy: 0.445, side: 0.56 };

/** O corpo do rostinho some suave nos últimos 30% de baixo da caixa (em vez de um corte reto). */
export const LOVA_FACE_MASK: CSSProperties = {
  maskImage: "linear-gradient(to bottom, #000 70%, transparent 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, #000 70%, transparent 100%)",
};

/**
 * A sombra do chão vai até a borda direita do quadro e o render a corta reto ali. Na faixa de baixo do quadro (abaixo
 * de 68%) ela some suave entre 89% e 99,5% da largura; nada do Lova passa de 88% nessa faixa (medido em todos os
 * clipes v3: o escalímetro e o pulo do «entregou» chegam a 0,878), então só a sombra é tocada.
 */
const MASCARA_SOMBRA = "linear-gradient(#000, #000), linear-gradient(to right, #000 89%, transparent 99.5%)";
export const LOVA_BODY_MASK: CSSProperties = {
  maskImage: MASCARA_SOMBRA,
  WebkitMaskImage: MASCARA_SOMBRA,
  maskSize: "100% 68%, 100% 32.5%",
  WebkitMaskSize: "100% 68%, 100% 32.5%",
  maskPosition: "0 0, 0 100%",
  WebkitMaskPosition: "0 0, 0 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

/** Os clipes de vidro (pensando): fora do rostinho. */
export const LOVA_GLASS_CLIPS = ["pensando", "pensando-entra", "pensando-sai"];
const SEM_VIDRO = new WeakMap<LovaManifest, LovaManifest>();
/** O manifesto do rostinho: o mesmo, sem os clipes de vidro (mesmo objeto a cada render, para não recriar o player). */
export function faceManifest(m: LovaManifest): LovaManifest {
  let f = SEM_VIDRO.get(m);
  if (!f) {
    const clips = { ...m.clips };
    for (const n of LOVA_GLASS_CLIPS) delete clips[n];
    f = { ...m, clips };
    SEM_VIDRO.set(m, f);
  }
  return f;
}

/**
 * Tamanho e posição do quadro do clipe para o Lova ocupar a ALTURA da caixa, pés no fundo — em % da caixa, para seguir
 * qualquer CSS de quem usa (ex.: a LovaHome encolhe o mascote no celular com classes). `side` (px) só escolhe o arquivo.
 */
export function bodyLayout(frame: LovaFrame | null | undefined, altura: number): { side: number; style: CSSProperties } {
  const f = frame ?? QUADRO_PADRAO;
  const k = 1 / (f.feet - f.top);
  const pct = (v: number) => `${+(v * 100).toFixed(3)}%`;
  return {
    side: Math.round(altura * k),
    style: {
      position: "absolute", height: pct(k), width: "auto", aspectRatio: "1 / 1",
      top: pct(1 - f.feet * k), left: "50%", transform: `translateX(${pct(-f.cx)})`,
      ...LOVA_BODY_MASK,
    },
  };
}

export function faceLayout(lado: number): { side: number; style: CSSProperties } {
  const side = Math.round(lado / LOVA_FACE_CROP.side);
  return {
    side,
    style: { position: "absolute", left: Math.round(lado / 2 - LOVA_FACE_CROP.cx * side), top: Math.round(lado / 2 - LOVA_FACE_CROP.cy * side) },
  };
}

/** Rostinhos que ficam parados (pôster): o repouso de cada resposta antiga do chat. */
export const FACE_STILL: LovaState[] = ["idle", "listening"];

export function LovaClipView({ manifest, baseUrl, state, form, variant, size, animated }: LovaClipRendererOptions & LovaRenderProps) {
  const face = variant === "face";
  const { side, style } = face ? faceLayout(size) : bodyLayout(manifest.frame, size);
  const ev = mascotEvent(state);
  const inst = ev === "working" && !face ? LOVA_FORM_INSTRUMENT[form] : null;
  const view = (
    <LovaAnimated manifest={face ? faceManifest(manifest) : manifest} baseUrl={baseUrl} size={side} screen={face ? "home" : LOVA_FORM_SCREEN[form]}
      state={ev} instrument={inst} still={face ? FACE_STILL.includes(state) : !animated} style={style}
      className="pointer-events-none" />
  );
  // o rostinho recorta (caixa própria, relativa); o corpo pode transbordar a caixa (pulo, braços, formas)
  return face
    ? <span className="relative block overflow-hidden" style={{ width: size, height: size, ...LOVA_FACE_MASK }}>{view}</span>
    : view;
}

export function createLovaClipRenderer(o: LovaClipRendererOptions): LovaRenderer {
  return (p) => <LovaClipView key={p.variant} {...o} {...p} />;
}
