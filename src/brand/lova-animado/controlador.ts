/**
 * Lova animado — o controlador dos dois `<video>` (sem React; testável com vídeos de mentira).
 *
 * Dois vídeos empilhados: um toca na frente, o outro espera atrás já carregado com o PRÓXIMO clipe (só o próximo
 * provável, nada mais). Quando o da frente termina, o de trás começa e só troca de lugar quando JÁ TEM UM QUADRO NA TELA
 * (`requestVideoFrameCallback`; sem ele, o `playing` com imagem) — o último quadro do clipe que acabou fica na tela até
 * lá. O vídeo que saiu só recebe o clipe seguinte DEPOIS de escondido: carregar nele antes apagava o quadro que ainda
 * estava visível (o «pisca» medido no staging em 30/10/2026: vídeo visível com readyState 0 na troca). Pelo mesmo
 * motivo, um evento no meio da troca só replaneja; o carregamento espera a troca terminar.
 */
import {
  advance, dispatch, setScreen, startPlayer,
  type LovaInstrument, type LovaManifest, type LovaPlayerEvent, type LovaPlayerState, type LovaScreen,
} from "./maquina";

export interface VideoLike {
  src: string;
  currentTime: number;
  preload: string;
  style: { opacity: string; zIndex?: string };
  play(): Promise<void> | void;
  pause(): void;
  load(): void;
  addEventListener(type: string, fn: () => void): void;
  removeEventListener(type: string, fn: () => void): void;
  /** 0–4 (HTMLMediaElement); ≥ 2 = há um quadro para mostrar. */
  readonly readyState?: number;
  /** Chama `cb` quando um quadro novo deste vídeo é apresentado (Chrome, Safari 15.4+, Firefox 132+). */
  requestVideoFrameCallback?: (cb: () => void) => number;
}

/** Sem `requestVideoFrameCallback` apresentado em tanto tempo, troca mesmo assim (aba sem pintura, navegador antigo). */
export const SWAP_FALLBACK_MS = 150;

/** Pinturas em que os dois vídeos ficam visíveis na troca (as emendas são a mesma pose: não se percebe). */
export const HIDE_AFTER_FRAMES = 3;

/** `fn` depois de `n` pinturas; na aba oculta (sem `requestAnimationFrame`), pelo prazo. Roda uma vez só. */
export function depoisDePintar(n: number, fn: () => void): void {
  let feito = false;
  const uma = () => { if (!feito) { feito = true; clearTimeout(prazo); fn(); } };
  const prazo = setTimeout(uma, SWAP_FALLBACK_MS);
  const passo = (falta: number) => { if (falta <= 0) uma(); else if (!feito) requestAnimationFrame(() => passo(falta - 1)); };
  if (typeof requestAnimationFrame === "function") passo(n);
}

export interface LovaControllerOptions {
  a: VideoLike;
  b: VideoLike;
  manifest: LovaManifest;
  screen?: LovaScreen;
  urlFor: (clip: string) => string;
  random?: () => number;
  /** Avisa cada clipe que COMEÇA a tocar (para a página de demonstração e para depurar). */
  onClip?: (clip: string, state: LovaPlayerState) => void;
  /** Um vídeo falhou (formato, rede): a tela mostra o Lova parado. */
  onError?: () => void;
  /** O primeiro quadro do primeiro clipe está na tela: quem mostrava o pôster pode tirá-lo. */
  onReady?: () => void;
}

export class LovaVideoController {
  state: LovaPlayerState;
  pending: LovaPlayerState;
  private front: VideoLike;
  private back: VideoLike;
  private readonly rnd: () => number;
  private paused = false;
  private destroyed = false;
  /** O vídeo que entrou e ainda não apareceu (o que saiu continua visível até lá). */
  private entrando: VideoLike | null = null;
  private readonly handlers: Array<[VideoLike, string, () => void]> = [];

  constructor(private readonly o: LovaControllerOptions) {
    this.rnd = o.random ?? Math.random;
    this.front = o.a;
    this.back = o.b;
    this.state = startPlayer(o.manifest, o.screen ?? "home", this.rnd);
    this.pending = advance(this.state, this.rnd);
    for (const v of [o.a, o.b]) {
      this.on(v, "ended", () => { if (v === this.front) this.next(); });
      this.on(v, "error", () => { if (!this.destroyed) o.onError?.(); });
    }
  }

  private on(v: VideoLike, type: string, fn: () => void) {
    v.addEventListener(type, fn);
    this.handlers.push([v, type, fn]);
  }

  /** Monta o primeiro clipe na frente e o próximo atrás. A frente só aparece com o 1º quadro (até lá, o pôster). */
  start(): void {
    const primeiro = this.front;
    this.esconde(primeiro);
    this.esconde(this.back);
    this.carrega(primeiro, this.state.current, "auto");
    this.entrando = primeiro;
    this.quandoTemQuadro(primeiro, () => {
      if (this.front !== primeiro) return;
      this.entrando = null;
      this.mostra(primeiro, this.back);
      this.o.onReady?.();
    });
    this.toca(primeiro);
    this.o.onClip?.(this.state.current, this.state);
    this.carrega(this.back, this.pending.current, "auto");
  }

  /** Um evento do Lova (pensando, entregou…): muda o plano; o corte acontece no fim do clipe atual. */
  send(ev: LovaPlayerEvent, instrument?: LovaInstrument | null): void {
    this.replaneja(dispatch(this.state, ev, instrument));
  }

  setScreen(screen: LovaScreen): void {
    if (screen === this.state.screen) return;
    this.replaneja(setScreen(this.state, screen));
  }

  pause(): void {
    this.paused = true;
    this.front.pause();
  }

  resume(): void {
    if (!this.paused || this.destroyed) return;
    this.paused = false;
    this.toca(this.front);
  }

  destroy(): void {
    this.destroyed = true;
    for (const [v, t, fn] of this.handlers) v.removeEventListener(t, fn);
    this.front.pause();
    this.back.pause();
  }

  private replaneja(novo: LovaPlayerState): void {
    // o clipe atual continua; o que muda é o PRÓXIMO — refeito a partir do lugar onde o atual termina
    this.state = { ...novo, current: this.state.current, place: this.state.place, sinceBlink: this.state.sinceBlink };
    const antes = this.pending.current;
    this.pending = advance(this.state, this.rnd);
    // no meio de uma troca o de trás ainda é o que está na tela: quem carrega é o fim da troca
    if (this.pending.current !== antes && !this.entrando) this.carrega(this.back, this.pending.current, "auto");
  }

  /** O clipe da frente terminou: o de trás entra (e só troca de lugar com um quadro na tela). */
  next(): void {
    if (this.destroyed) return;
    const entra = this.back;
    const sai = this.front;
    this.state = this.pending;
    const url = this.o.urlFor(this.state.current);
    if (!sameUrl(entra.src, url)) this.carrega(entra, this.state.current, "auto");
    entra.currentTime = 0;
    this.front = entra;
    this.back = sai;
    this.entrando = entra;
    const troca = () => {
      if (this.destroyed || this.front !== entra) return;
      this.mostra(entra, sai, () => {
        this.entrando = null;
        // só agora, com o que saiu escondido, ele recebe o clipe seguinte
        this.carrega(sai, this.pending.current, "auto");
      });
    };
    this.o.onClip?.(this.state.current, this.state);
    this.pending = advance(this.state, this.rnd);
    if (this.paused) troca();
    else {
      this.quandoTemQuadro(entra, troca);
      this.toca(entra);
    }
  }

  /** `fn` uma vez, quando `v` já tem um quadro apresentado: `playing` + `requestVideoFrameCallback` (com prazo). */
  private quandoTemQuadro(v: VideoLike, fn: () => void): void {
    let feito = false;
    const uma = () => { if (!feito && !this.destroyed) { feito = true; fn(); } };
    const tocando = () => {
      v.removeEventListener("playing", tocando);
      if (typeof v.requestVideoFrameCallback === "function") {
        v.requestVideoFrameCallback(uma);
        setTimeout(() => { if ((v.readyState ?? 4) >= 2) uma(); }, SWAP_FALLBACK_MS);
      } else uma();
    };
    v.addEventListener("playing", tocando);
  }

  /**
   * O que entra aparece por cima; o que saiu só some `HIDE_AFTER_FRAMES` pinturas depois. Esconder os dois na mesma pintura
   * deixava UM QUADRO SEM LOVA em quase toda troca (27 de 28, medido no Chromium em 24/12/2026): o vídeo que estava em
   * opacity 0 ainda não tinha camada pintada.
   */
  private mostra(frente: VideoLike, tras: VideoLike, depois?: () => void) {
    tras.style.zIndex = "0";
    frente.style.zIndex = "1";
    frente.style.opacity = "1";
    depoisDePintar(HIDE_AFTER_FRAMES, () => {
      if (this.destroyed || this.front !== frente) return;
      this.esconde(tras);
      depois?.();
    });
  }

  private esconde(v: VideoLike) {
    v.style.opacity = "0";
    v.style.zIndex = "0";
  }

  private carrega(v: VideoLike, clip: string, preload: string) {
    const url = this.o.urlFor(clip);
    if (sameUrl(v.src, url)) return;
    v.preload = preload;
    v.src = url;
    v.load();
  }

  private toca(v: VideoLike) {
    try {
      const p = v.play();
      if (p && typeof (p as Promise<void>).catch === "function") (p as Promise<void>).catch(() => undefined);
    } catch {
      /* autoplay recusado: fica no quadro parado */
    }
  }
}

/** `video.src` volta absoluto; a URL do manifesto pode ser relativa. */
export function sameUrl(atual: string, alvo: string): boolean {
  if (!atual) return false;
  if (atual === alvo) return true;
  return atual.endsWith(alvo.replace(/^\.?\//, "/")) || atual.endsWith(alvo);
}
