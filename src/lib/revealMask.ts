/**
 * Drives the CSS mask-image (-webkit-mask-image) on `.fluid-reveal-copy` layers
 * from a small (~256px long edge) offscreen 2D canvas snapshot of the WebGL fluid.
 */
export class RevealMaskController {
  private maskCanvas: HTMLCanvasElement;
  private maskCtx: CanvasRenderingContext2D | null;
  private visibleNodes = new Set<HTMLElement>();
  private allNodes = new Set<HTMLElement>();
  private intersectionObs: IntersectionObserver | null = null;
  private mutationObs: MutationObserver | null = null;
  private resizeObs: ResizeObserver | null = null;
  private decodeToken = 0;
  private decoderImg: HTMLImageElement;
  private isActive = false;
  private isDisposed = false;
  private maskW = 256;
  private maskH = 160;

  constructor() {
    this.maskCanvas = document.createElement("canvas");
    this.maskCtx = this.maskCanvas.getContext("2d");
    this.decoderImg = new Image();

    this.updateViewportSize();
    this.setupObservers();

    document.fonts?.ready.then(() => {
      if (!this.isDisposed && this.isActive) {
        this.syncRects();
      }
    });
  }

  public updateViewportSize() {
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const longEdge = 256;
    if (vw >= vh) {
      this.maskW = longEdge;
      this.maskH = Math.max(1, Math.round((longEdge * vh) / vw));
    } else {
      this.maskH = longEdge;
      this.maskW = Math.max(1, Math.round((longEdge * vw) / vh));
    }
    this.maskCanvas.width = this.maskW;
    this.maskCanvas.height = this.maskH;

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--fluid-vw", `${vw}px`);
    rootStyle.setProperty("--fluid-vh", `${vh}px`);
  }

  private setupObservers() {
    this.intersectionObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            this.visibleNodes.add(el);
          } else {
            this.visibleNodes.delete(el);
          }
        }
        if (this.isActive) {
          this.syncRects();
        }
      },
      { rootMargin: "120px 0px" }
    );

    this.resizeObs =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (this.isActive) this.syncRects();
          })
        : null;

    this.collectNodes();

    this.mutationObs = new MutationObserver(() => {
      this.collectNodes();
    });
    this.mutationObs.observe(document.body, { childList: true, subtree: true });
  }

  private collectNodes() {
    const nodes = document.querySelectorAll<HTMLElement>(".fluid-reveal-copy");
    const nextSet = new Set(nodes);

    for (const existing of this.allNodes) {
      if (!nextSet.has(existing)) {
        this.intersectionObs?.unobserve(existing);
        this.resizeObs?.unobserve(existing);
        this.visibleNodes.delete(existing);
        this.allNodes.delete(existing);
      }
    }

    for (const el of nextSet) {
      if (!this.allNodes.has(el)) {
        this.allNodes.add(el);
        this.intersectionObs?.observe(el);
        this.resizeObs?.observe(el);
      }
    }
  }

  public syncRects() {
    if (this.isDisposed || this.visibleNodes.size === 0) return;

    // Batch DOM reads before writes to avoid layout thrashing
    const reads: Array<{ el: HTMLElement; left: number; top: number }> = [];
    for (const el of this.visibleNodes) {
      const rect = el.getBoundingClientRect();
      reads.push({ el, left: rect.left, top: rect.top });
    }

    for (const { el, left, top } of reads) {
      el.style.setProperty("--mx", `${-left}px`);
      el.style.setProperty("--my", `${-top}px`);
    }
  }

  public updateFromFluid(active: boolean, webglCanvas: HTMLCanvasElement) {
    if (this.isDisposed) return;

    if (!active) {
      if (this.isActive) {
        this.isActive = false;
        this.decodeToken++;
        document.documentElement.classList.remove("fluid-reveal-active");
        document.documentElement.style.setProperty(
          "--fluid-mask",
          "linear-gradient(transparent, transparent)"
        );
      }
      return;
    }

    if (!this.maskCtx) return;

    this.isActive = true;
    this.syncRects();

    this.maskCtx.clearRect(0, 0, this.maskW, this.maskH);
    this.maskCtx.drawImage(webglCanvas, 0, 0, this.maskW, this.maskH);

    const dataUrl = this.maskCanvas.toDataURL("image/png");
    const token = ++this.decodeToken;
    this.decoderImg.src = dataUrl;

    const applyMask = () => {
      if (this.isDisposed || !this.isActive || token !== this.decodeToken) return;
      document.documentElement.style.setProperty("--fluid-mask", `url("${dataUrl}")`);
      document.documentElement.classList.add("fluid-reveal-active");
    };

    if (typeof this.decoderImg.decode === "function") {
      this.decoderImg.decode().then(applyMask).catch(applyMask);
    } else {
      applyMask();
    }
  }

  public dispose() {
    this.isDisposed = true;
    this.decodeToken++;
    this.intersectionObs?.disconnect();
    this.mutationObs?.disconnect();
    this.resizeObs?.disconnect();
    this.visibleNodes.clear();
    this.allNodes.clear();
    document.documentElement.classList.remove("fluid-reveal-active");
    document.documentElement.style.removeProperty("--fluid-mask");
  }
}
