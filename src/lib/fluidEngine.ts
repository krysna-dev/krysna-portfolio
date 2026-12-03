import * as THREE from "three";

export interface FluidEngineOptions {
  canvas: HTMLCanvasElement;
  onUnsupported?: () => void;
  /** Called after each frame draw with whether dye is currently visible on screen. */
  onFrameRendered?: (active: boolean, canvas: HTMLCanvasElement) => void;
}

interface StrokeSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  vx: number;
  vy: number;
  velRadius: number;
  dyeR0: number;
  dyeR1: number;
  dyePeak: number;
}

interface ActiveSplash {
  x: number;
  y: number;
  strength: number;
  elapsed: number;
  phase: number;
}

const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// 1. Velocity Advection + Drag-Blended Capsule Strokes + 5-Lobed Swirling Click Splash + Clamp
const VELOCITY_ADVECT_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
uniform vec2 uAspect;
uniform float uDt;
uniform float uDissipation;
uniform float uMaxVelocity;
uniform float uDrag;

uniform int uStrokeCount;
uniform vec4 uStrokePos[6];
uniform vec2 uStrokeVel[6];
uniform float uStrokeRadius[6];

uniform int uSplashCount;
uniform vec4 uSplashPos[4];
uniform float uSplashRadius;
uniform float uSplashSpeed;
uniform float uSplashSwirl;

float distToSegment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float len2 = dot(ab, ab);
  if (len2 < 1e-8) return length(p - a);
  float t = clamp(dot(p - a, ab) / len2, 0.0, 1.0);
  return length(p - (a + ab * t));
}

void main() {
  vec2 vel = texture2D(uVelocity, vUv).xy;
  vec2 prevUv = clamp(vUv - vel * uDt * uTexelSize, vec2(0.0), vec2(1.0));
  vec2 s = texture2D(uVelocity, prevUv).xy * uDissipation;

  vec2 pAspect = vUv * uAspect;

  // Drag-mixed capsule strokes matching reference (slick.fx.advect)
  for (int i = 0; i < 6; i++) {
    if (i >= uStrokeCount) break;
    vec2 a = uStrokePos[i].xy * uAspect;
    vec2 b = uStrokePos[i].zw * uAspect;
    float r = max(1e-5, uStrokeRadius[i]);
    float d = distToSegment(pAspect, a, b);
    float w = exp(-(d * d) / (r * r));
    s = mix(s, uStrokeVel[i], w * uDrag);
  }

  // 5-lobed swirling velocity bursts over 0.22s
  for (int i = 0; i < 4; i++) {
    if (i >= uSplashCount) break;
    vec2 center = uSplashPos[i].xy * uAspect;
    vec2 delta = pAspect - center;
    float r = length(delta);
    float rad = max(1e-5, uSplashRadius);
    if (r < rad * 3.0) {
      float angle = atan(delta.y, delta.x);
      float lobes = 1.0 + 0.42 * cos(5.0 * angle + uSplashPos[i].z);
      float falloff = exp(-(r * r) / (rad * rad)) * lobes * (1.0 - uSplashPos[i].w);
      vec2 dir = r > 1e-5 ? delta / r : vec2(1.0, 0.0);
      vec2 swirl = vec2(-dir.y, dir.x);
      s += (dir + swirl * uSplashSwirl) * falloff * uSplashSpeed;
    }
  }

  float speed = length(s);
  if (speed > uMaxVelocity) {
    s = (s / speed) * uMaxVelocity;
  }

  gl_FragColor = vec4(s, 0.0, 1.0);
}
`;

// 2. Curl
const CURL_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;

void main() {
  float L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = 0.5 * ((R - L) - (T - B));
  gl_FragColor = vec4(vorticity, 0.0, 0.0, 1.0);
}
`;

// 3. Vorticity Confinement
const VORTICITY_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;

void main() {
  float L = texture2D(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture2D(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 1e-4;
  force *= uCurlStrength * C;

  vec2 vel = texture2D(uVelocity, vUv).xy + force * uDt;
  gl_FragColor = vec4(vel, 0.0, 1.0);
}
`;

// 4. Divergence (closed-wall reflection boundaries)
const DIVERGENCE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;

void main() {
  float L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  vec2 C = texture2D(uVelocity, vUv).xy;

  if (vUv.x - uTexelSize.x < 0.0) L = -C.x;
  if (vUv.x + uTexelSize.x > 1.0) R = -C.x;
  if (vUv.y + uTexelSize.y > 1.0) T = -C.y;
  if (vUv.y - uTexelSize.y < 0.0) B = -C.y;

  float div = 0.5 * ((R - L) + (T - B));
  gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

// 5. Jacobi Pressure Solve (uScale = 0.8 on iter 0, 1.0 thereafter)
const PRESSURE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
uniform float uScale;

void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture2D(uDivergence, vUv).x;
  float p = ((L + R + B + T) * uScale - div) * 0.25;
  gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
}
`;

// 6. Gradient Projection
const GRADIENT_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;

void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;

  vec2 vel = texture2D(uVelocity, vUv).xy;
  vel -= 0.5 * vec2(R - L, T - B);
  gl_FragColor = vec4(vel, 0.0, 1.0);
}
`;

// 7. Dye Advection (4-tap cubic B-spline velocity) + Scroll Shift + Decay + Super-Gaussian Max Paint
const DYE_PAINT_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uDye;
uniform sampler2D uVelocity;
uniform vec2 uVelTexelSize;
uniform vec2 uVelSize;
uniform vec2 uAspect;
uniform float uDt;
uniform float uDecay;
uniform float uShiftY;
uniform float uVelActive;

uniform int uStrokeCount;
uniform vec4 uStrokePos[6];
uniform vec2 uStrokeRadii[6]; // (r0, r1) tapered along segment
uniform float uStrokePeak[6];

uniform int uSplashCount;
uniform vec4 uSplashPos[4];   // (x, y, phase, blotRadius)
uniform float uSplashPeak[4];

vec4 cubicWeights(float x) {
  float x2 = x * x;
  float x3 = x2 * x;
  float w0 = (1.0 / 6.0) * (-x3 + 3.0 * x2 - 3.0 * x + 1.0);
  float w1 = (1.0 / 6.0) * (3.0 * x3 - 6.0 * x2 + 4.0);
  float w2 = (1.0 / 6.0) * (-3.0 * x3 + 3.0 * x2 + 3.0 * x + 1.0);
  float w3 = (1.0 / 6.0) * x3;
  return vec4(w0, w1, w2, w3);
}

vec2 sampleBSplineVelocity(vec2 uv) {
  vec2 coord = uv * uVelSize - 0.5;
  vec2 f = fract(coord);
  vec2 base = floor(coord);

  vec4 wx = cubicWeights(f.x);
  vec4 wy = cubicWeights(f.y);

  float sx0 = wx.x + wx.y;
  float sx1 = wx.z + wx.w;
  float sy0 = wy.x + wy.y;
  float sy1 = wy.z + wy.w;

  float ox0 = (base.x + wx.y / max(1e-5, sx0) + 0.5) * uVelTexelSize.x;
  float ox1 = (base.x + 2.0 + wx.w / max(1e-5, sx1) + 0.5) * uVelTexelSize.x;
  float oy0 = (base.y + wy.y / max(1e-5, sy0) + 0.5) * uVelTexelSize.y;
  float oy1 = (base.y + 2.0 + wy.w / max(1e-5, sy1) + 0.5) * uVelTexelSize.y;

  vec2 t00 = texture2D(uVelocity, clamp(vec2(ox0, oy0), 0.0, 1.0)).xy;
  vec2 t10 = texture2D(uVelocity, clamp(vec2(ox1, oy0), 0.0, 1.0)).xy;
  vec2 t01 = texture2D(uVelocity, clamp(vec2(ox0, oy1), 0.0, 1.0)).xy;
  vec2 t11 = texture2D(uVelocity, clamp(vec2(ox1, oy1), 0.0, 1.0)).xy;

  return (t00 * sx0 + t10 * sx1) * sy0 + (t01 * sx0 + t11 * sx1) * sy1;
}

void main() {
  vec2 vel = uVelActive > 0.5 ? sampleBSplineVelocity(vUv) : vec2(0.0);
  vec2 prevUv = vUv - vel * uDt * uVelTexelSize + vec2(0.0, uShiftY);

  float d = 0.0;
  if (prevUv.x >= 0.0 && prevUv.x <= 1.0 && prevUv.y >= 0.0 && prevUv.y <= 1.0) {
    d = texture2D(uDye, prevUv).x * uDecay;
  }

  vec2 pAspect = vUv * uAspect;

  // Tapered flat-topped max() stroke deposit using exp(-q^4)
  for (int i = 0; i < 6; i++) {
    if (i >= uStrokeCount) break;
    vec2 a = uStrokePos[i].xy * uAspect;
    vec2 b = uStrokePos[i].zw * uAspect;
    vec2 ab = b - a;
    float len2 = dot(ab, ab);
    float t = len2 > 1e-8 ? clamp(dot(pAspect - a, ab) / len2, 0.0, 1.0) : 0.0;
    float dist = length(pAspect - (a + ab * t));
    float rad = max(1e-5, mix(uStrokeRadii[i].x, uStrokeRadii[i].y, t));
    float q2 = (dist * dist) / (rad * rad);
    if (q2 < 4.0) {
      d = max(d, uStrokePeak[i] * exp(-(q2 * q2)));
    }
  }

  // 3-harmonic wavy click blot
  for (int i = 0; i < 4; i++) {
    if (i >= uSplashCount) break;
    vec2 c = uSplashPos[i].xy * uAspect;
    vec2 delta = pAspect - c;
    float r = length(delta);
    float angle = atan(delta.y, delta.x);
    float modR = max(1e-5, uSplashPos[i].w) * (
      1.0
      + 0.16 * cos(3.0 * angle + uSplashPos[i].z)
      + 0.10 * sin(5.0 * angle - uSplashPos[i].z * 1.4)
      + 0.06 * cos(7.0 * angle + uSplashPos[i].z * 0.7)
    );
    float q = r / modR;
    if (q < 4.0) {
      d = max(d, uSplashPeak[i] * exp(-q));
    }
  }

  gl_FragColor = vec4(clamp(d, 0.0, 2.0), 0.0, 0.0, 1.0);
}
`;

// 8. Composite Shader: Cubic B-spline Dye Sampling + Threshold (0.5) + 1px AA + Wet Specular Sheen
const COMPOSITE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uDye;
uniform vec2 uDyeSize;
uniform vec2 uDyeTexelSize;
uniform float uTexelPerPx; // dyeW / cssW (dye texels per CSS px)
uniform vec2 uLightSurfaceBounds; // normalized UV bounds [bottom, top]

vec4 cubicWeights(float x) {
  float x2 = x * x;
  float x3 = x2 * x;
  float w0 = (1.0 / 6.0) * (-x3 + 3.0 * x2 - 3.0 * x + 1.0);
  float w1 = (1.0 / 6.0) * (3.0 * x3 - 6.0 * x2 + 4.0);
  float w2 = (1.0 / 6.0) * (-3.0 * x3 + 3.0 * x2 + 3.0 * x + 1.0);
  float w3 = (1.0 / 6.0) * x3;
  return vec4(w0, w1, w2, w3);
}

float sampleDyeBSpline(vec2 uv) {
  vec2 coord = uv * uDyeSize - 0.5;
  vec2 f = fract(coord);
  vec2 base = floor(coord);

  vec4 wx = cubicWeights(f.x);
  vec4 wy = cubicWeights(f.y);

  float sx0 = wx.x + wx.y;
  float sx1 = wx.z + wx.w;
  float sy0 = wy.x + wy.y;
  float sy1 = wy.z + wy.w;

  float ox0 = (base.x + wx.y / max(1e-5, sx0) + 0.5) * uDyeTexelSize.x;
  float ox1 = (base.x + 2.0 + wx.w / max(1e-5, sx1) + 0.5) * uDyeTexelSize.x;
  float oy0 = (base.y + wy.y / max(1e-5, sy0) + 0.5) * uDyeTexelSize.y;
  float oy1 = (base.y + 2.0 + wy.w / max(1e-5, sy1) + 0.5) * uDyeTexelSize.y;

  float t00 = texture2D(uDye, clamp(vec2(ox0, oy0), 0.0, 1.0)).x;
  float t10 = texture2D(uDye, clamp(vec2(ox1, oy0), 0.0, 1.0)).x;
  float t01 = texture2D(uDye, clamp(vec2(ox0, oy1), 0.0, 1.0)).x;
  float t11 = texture2D(uDye, clamp(vec2(ox1, oy1), 0.0, 1.0)).x;

  return (t00 * sx0 + t10 * sx1) * sy0 + (t01 * sx0 + t11 * sx1) * sy1;
}

void main() {
  float d = sampleDyeBSpline(vUv);
  if (d < 0.08) discard;

  // Finite-difference gradient in dye-texel units -> CSS-px slope
  float dx = (sampleDyeBSpline(vUv + vec2(uDyeTexelSize.x, 0.0)) - sampleDyeBSpline(vUv - vec2(uDyeTexelSize.x, 0.0))) * 0.5;
  float dy = (sampleDyeBSpline(vUv + vec2(0.0, uDyeTexelSize.y)) - sampleDyeBSpline(vUv - vec2(0.0, uDyeTexelSize.y))) * 0.5;
  vec2 grad = vec2(dx, dy);
  float gradTexel = length(grad);
  float gradPx = gradTexel * uTexelPerPx;

  float aa = clamp(gradPx, 0.0015, 0.15);
  float cov = clamp((d - 0.5) / aa + 0.5, 0.0, 1.0);
  if (cov <= 0.002) discard;

  // Distance inward from threshold in CSS px for wet sheen band [1.2, 3.2, 4.0, 11.0]
  float distPx = (d - 0.5) / max(gradPx, 1e-5);
  float band = smoothstep(1.2, 3.2, distPx) * (1.0 - smoothstep(4.0, 11.0, distPx));
  vec2 lightDir = normalize(vec2(-0.6, 0.8));
  vec2 gradNorm = gradTexel > 1e-5 ? grad / gradTexel : vec2(0.0);
  float facing = smoothstep(0.05, 0.85, dot(-gradNorm, lightDir));

  float isOnLightSurface =
    step(uLightSurfaceBounds.x, vUv.y) * step(vUv.y, uLightSurfaceBounds.y);

  // Color each part of the fluid according to the page surface underneath it.
  vec3 emeraldOnDark = vec3(0.063, 0.725, 0.506);  // #10B981
  vec3 darkOnLight = vec3(0.043, 0.059, 0.063);    // #0B0F10
  vec3 baseColor = mix(emeraldOnDark, darkOnLight, isOnLightSurface);

  float uSheen = mix(0.22, 0.0, isOnLightSurface);
  vec3 gammaMixed = mix(sqrt(baseColor), vec3(1.0), band * facing * uSheen);
  vec3 finalColor = gammaMixed * gammaMixed;

  gl_FragColor = vec4(finalColor * cov, cov);
}
`;

export class StableFluidEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private quad: THREE.Mesh;

  private velA!: THREE.WebGLRenderTarget;
  private velB!: THREE.WebGLRenderTarget;
  private curlRT!: THREE.WebGLRenderTarget;
  private divRT!: THREE.WebGLRenderTarget;
  private pressA!: THREE.WebGLRenderTarget;
  private pressB!: THREE.WebGLRenderTarget;
  private dyeA!: THREE.WebGLRenderTarget;
  private dyeB!: THREE.WebGLRenderTarget;

  private velAdvectMat: THREE.ShaderMaterial;
  private curlMat: THREE.ShaderMaterial;
  private vorticityMat: THREE.ShaderMaterial;
  private divMat: THREE.ShaderMaterial;
  private pressMat: THREE.ShaderMaterial;
  private gradMat: THREE.ShaderMaterial;
  private dyePaintMat: THREE.ShaderMaterial;
  private compositeMat: THREE.ShaderMaterial;

  private pendingStrokes: StrokeSegment[] = [];
  private activeSplashes: ActiveSplash[] = [];
  private splashSerial = 0;

  // Pointer smoothing state matching reference (EMA 0.35 / 0.65 + 0.12s gap)
  private lastPtrCssX: number | null = null;
  private lastPtrCssY: number | null = null;
  private lastPtrTime = 0;
  private smoothSpeed = 0;
  private isStrokeStart = true;

  private cssW = 1440;
  private cssH = 900;
  private simShort = 128;
  private simWidth = 205;
  private simHeight = 128;
  private dyeWidth = 720;
  private dyeHeight = 450;
  private jacobiIters = 5;

  private rafId: number | null = null;
  private lastTime = 0;
  private lastInputTime = 0;
  private dyeLevel = 0;
  private velCleared = true;
  private dyeCleared = true;
  private lastScrollY = 0;
  private isPaused = false;
  private isDisposed = false;
  private onFrameRendered?: (active: boolean, canvas: HTMLCanvasElement) => void;

  constructor({ canvas, onUnsupported, onFrameRendered }: FluidEngineOptions) {
    this.onFrameRendered = onFrameRendered;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;

    const gl = this.renderer.getContext();
    const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
    const hasFloat = isWebGL2
      ? Boolean(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))
      : Boolean(gl.getExtension("OES_texture_half_float"));

    if (!hasFloat) {
      onUnsupported?.();
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const strokePosInit = Array.from({ length: 6 }, () => new THREE.Vector4());
    const strokeVelInit = Array.from({ length: 6 }, () => new THREE.Vector2());
    const strokeRadInit = Array.from({ length: 6 }, () => 0.045);
    const dyeRadiiInit = Array.from({ length: 6 }, () => new THREE.Vector2(0.034, 0.034));
    const dyePeakInit = Array.from({ length: 6 }, () => 1.0);
    const splashPosInit = Array.from({ length: 4 }, () => new THREE.Vector4());
    const splashPeakInit = Array.from({ length: 4 }, () => 1.0);

    this.velAdvectMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: VELOCITY_ADVECT_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uTexelSize: { value: new THREE.Vector2() },
        uAspect: { value: new THREE.Vector2(1, 1) },
        uDt: { value: 0.016 },
        uDissipation: { value: 0.94 },
        uMaxVelocity: { value: 3000 },
        uDrag: { value: 0.85 },
        uStrokeCount: { value: 0 },
        uStrokePos: { value: strokePosInit },
        uStrokeVel: { value: strokeVelInit },
        uStrokeRadius: { value: strokeRadInit },
        uSplashCount: { value: 0 },
        uSplashPos: { value: splashPosInit },
        uSplashRadius: { value: 0.055 },
        uSplashSpeed: { value: 42 },
        uSplashSwirl: { value: 0.35 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.curlMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: CURL_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uTexelSize: { value: new THREE.Vector2() },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.vorticityMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: VORTICITY_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uCurl: { value: null },
        uTexelSize: { value: new THREE.Vector2() },
        uCurlStrength: { value: 2.0 },
        uDt: { value: 0.016 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.divMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: DIVERGENCE_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uTexelSize: { value: new THREE.Vector2() },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.pressMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: PRESSURE_FRAG,
      uniforms: {
        uPressure: { value: null },
        uDivergence: { value: null },
        uTexelSize: { value: new THREE.Vector2() },
        uScale: { value: 0.8 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.gradMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: GRADIENT_FRAG,
      uniforms: {
        uPressure: { value: null },
        uVelocity: { value: null },
        uTexelSize: { value: new THREE.Vector2() },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.dyePaintMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: DYE_PAINT_FRAG,
      uniforms: {
        uDye: { value: null },
        uVelocity: { value: null },
        uVelTexelSize: { value: new THREE.Vector2() },
        uVelSize: { value: new THREE.Vector2() },
        uAspect: { value: new THREE.Vector2(1, 1) },
        uDt: { value: 0.016 },
        uDecay: { value: 0.99 },
        uShiftY: { value: 0 },
        uVelActive: { value: 1 },
        uStrokeCount: { value: 0 },
        uStrokePos: { value: strokePosInit },
        uStrokeRadii: { value: dyeRadiiInit },
        uStrokePeak: { value: dyePeakInit },
        uSplashCount: { value: 0 },
        uSplashPos: { value: splashPosInit },
        uSplashPeak: { value: splashPeakInit },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.compositeMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: COMPOSITE_FRAG,
      uniforms: {
        uDye: { value: null },
        uDyeSize: { value: new THREE.Vector2() },
        uDyeTexelSize: { value: new THREE.Vector2() },
        uTexelPerPx: { value: 0.5 },
        uLightSurfaceBounds: { value: new THREE.Vector2(2, -1) },
      },
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      depthTest: false,
      depthWrite: false,
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.velAdvectMat);
    this.scene.add(this.quad);

    this.lastScrollY = window.scrollY;
    this.resize(window.innerWidth, window.innerHeight);
    this.lastTime = performance.now();
    this.lastInputTime = this.lastTime;
    this.startLoop();
  }

  private createRT(width: number, height: number): THREE.WebGLRenderTarget {
    return new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
    });
  }

  public resize(viewportWidth: number, viewportHeight: number) {
    if (this.isDisposed) return;
    this.cssW = Math.max(1, Math.round(viewportWidth));
    this.cssH = Math.max(1, Math.round(viewportHeight));

    const isNarrow = this.cssW < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.cssW, this.cssH, false);

    const aspect = this.cssW / this.cssH;
    const aspectVec = aspect >= 1 ? new THREE.Vector2(aspect, 1) : new THREE.Vector2(1, 1 / aspect);

    // Reference simShort: 128 desktop, 96 narrow; jacobi: 5 desktop, 3 narrow
    this.simShort = isNarrow ? 96 : 128;
    this.jacobiIters = isNarrow ? 3 : 5;
    this.simWidth = aspect >= 1 ? Math.round((this.simShort * this.cssW) / this.cssH) : this.simShort;
    this.simHeight = aspect >= 1 ? this.simShort : Math.round((this.simShort * this.cssH) / this.cssW);

    // Reference DYE scale: 0.5 (0.375 low/narrow), maxSide 1024
    const baseScale = isNarrow ? 0.375 : 0.5;
    const maxSide = 1024;
    const clampedScale = Math.min(baseScale, maxSide / Math.max(this.cssW, this.cssH, 1));
    this.dyeWidth = Math.max(1, Math.round(this.cssW * clampedScale));
    this.dyeHeight = Math.max(1, Math.round(this.cssH * clampedScale));

    this.disposeTargets();
    this.velA = this.createRT(this.simWidth, this.simHeight);
    this.velB = this.createRT(this.simWidth, this.simHeight);
    this.curlRT = this.createRT(this.simWidth, this.simHeight);
    this.divRT = this.createRT(this.simWidth, this.simHeight);
    this.pressA = this.createRT(this.simWidth, this.simHeight);
    this.pressB = this.createRT(this.simWidth, this.simHeight);
    this.dyeA = this.createRT(this.dyeWidth, this.dyeHeight);
    this.dyeB = this.createRT(this.dyeWidth, this.dyeHeight);

    const simTexel = new THREE.Vector2(1 / this.simWidth, 1 / this.simHeight);
    const dyeTexel = new THREE.Vector2(1 / this.dyeWidth, 1 / this.dyeHeight);

    this.velAdvectMat.uniforms.uTexelSize.value.copy(simTexel);
    this.velAdvectMat.uniforms.uAspect.value.copy(aspectVec);
    this.curlMat.uniforms.uTexelSize.value.copy(simTexel);
    this.vorticityMat.uniforms.uTexelSize.value.copy(simTexel);
    this.vorticityMat.uniforms.uCurlStrength.value = 2.0 * (this.simShort / 128);
    this.divMat.uniforms.uTexelSize.value.copy(simTexel);
    this.pressMat.uniforms.uTexelSize.value.copy(simTexel);
    this.gradMat.uniforms.uTexelSize.value.copy(simTexel);

    this.dyePaintMat.uniforms.uVelTexelSize.value.copy(simTexel);
    this.dyePaintMat.uniforms.uVelSize.value.set(this.simWidth, this.simHeight);
    this.dyePaintMat.uniforms.uAspect.value.copy(aspectVec);

    this.compositeMat.uniforms.uDyeSize.value.set(this.dyeWidth, this.dyeHeight);
    this.compositeMat.uniforms.uDyeTexelSize.value.copy(dyeTexel);
    this.compositeMat.uniforms.uTexelPerPx.value = this.dyeWidth / this.cssW;
  }

  private smoothstep(edge0: number, edge1: number, x: number): number {
    const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  public addPointerMove(clientX: number, clientY: number) {
    if (this.isPaused || this.isDisposed) return;

    const now = performance.now();
    const dtSec = Math.max(0.001, (now - this.lastPtrTime) / 1000);

    // Reference strokeGap: 0.12s, or jump > 0.35 * hypot(cssW, cssH)
    if (
      this.lastPtrCssX === null ||
      this.lastPtrCssY === null ||
      dtSec > 0.12
    ) {
      this.lastPtrCssX = clientX;
      this.lastPtrCssY = clientY;
      this.lastPtrTime = now;
      this.smoothSpeed = 0;
      this.isStrokeStart = true;
      return;
    }

    const dxCss = clientX - this.lastPtrCssX;
    const dyCss = clientY - this.lastPtrCssY;
    const segLenCss = Math.hypot(dxCss, dyCss);
    if (segLenCss < 0.5) return;

    const maxJump = 0.35 * Math.hypot(this.cssW, this.cssH);
    if (segLenCss > maxJump) {
      this.lastPtrCssX = clientX;
      this.lastPtrCssY = clientY;
      this.lastPtrTime = now;
      this.smoothSpeed = 0;
      this.isStrokeStart = true;
      return;
    }

    // EMA speed smoothing: 0.35 * prev + 0.65 * inst
    const instSpeed = segLenCss / dtSec;
    this.smoothSpeed = this.smoothSpeed > 0 ? this.smoothSpeed * 0.35 + instSpeed * 0.65 : instSpeed;

    const isNarrow = this.cssW < 768;
    const tVel = this.smoothstep(150, 3200, this.smoothSpeed);
    const velRadius = (isNarrow ? 1.25 : 1) * (0.045 + (0.085 - 0.045) * tVel);

    // Sim-cell velocity: force = 0.18, converted from CSS px/s to sim cells/s
    const cellPx = this.cssW / Math.max(1, this.simWidth);
    const vx = ((dxCss / segLenCss) * (this.smoothSpeed * 0.18)) / cellPx;
    const vy = ((-dyCss / segLenCss) * (this.smoothSpeed * 0.18)) / cellPx;

    const tDye = this.smoothstep(120, 2400, this.smoothSpeed);
    const dyeRadius = (isNarrow ? 1.4 : 1) * (0.034 + (0.064 - 0.034) * tDye);
    const dyeR0 = this.isStrokeStart ? dyeRadius * 0.6 : dyeRadius;
    const dyeR1 = dyeRadius;
    const dyePeak = 1.25 * (0.8 + 0.2 * tDye);

    const x0 = this.lastPtrCssX / this.cssW;
    const y0 = 1 - this.lastPtrCssY / this.cssH;
    const x1 = clientX / this.cssW;
    const y1 = 1 - clientY / this.cssH;

    if (this.pendingStrokes.length >= 6) {
      this.pendingStrokes.shift();
    }
    this.pendingStrokes.push({
      x0,
      y0,
      x1,
      y1,
      vx,
      vy,
      velRadius,
      dyeR0,
      dyeR1,
      dyePeak,
    });

    this.isStrokeStart = false;
    this.lastPtrCssX = clientX;
    this.lastPtrCssY = clientY;
    this.lastPtrTime = now;
    this.lastInputTime = now;
    this.dyeLevel = Math.max(this.dyeLevel, dyePeak);
    this.velCleared = false;
    this.dyeCleared = false;
  }

  public addSplash(clientX: number, clientY: number, strength = 0.18) {
    if (this.isPaused || this.isDisposed) return;
    if (this.activeSplashes.length >= 4) {
      this.activeSplashes.shift();
    }
    const phase = (this.splashSerial++ * 2.39996) % (Math.PI * 2);
    this.activeSplashes.push({
      x: clientX / this.cssW,
      y: 1 - clientY / this.cssH,
      strength,
      elapsed: 0,
      phase,
    });
    const now = performance.now();
    this.lastInputTime = now;
    this.dyeLevel = Math.max(this.dyeLevel, 0.5 + strength * 0.4);
    this.velCleared = false;
    this.dyeCleared = false;
  }

  public liftPointer() {
    this.lastPtrCssX = null;
    this.lastPtrCssY = null;
    this.smoothSpeed = 0;
    this.isStrokeStart = true;
  }

  public setLightSurfaceBounds(rect: Pick<DOMRectReadOnly, "top" | "bottom"> | null) {
    const bounds = this.compositeMat.uniforms.uLightSurfaceBounds.value as THREE.Vector2;
    if (!rect) {
      bounds.set(2, -1);
      return;
    }

    bounds.set(1 - rect.bottom / this.cssH, 1 - rect.top / this.cssH);
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
    if (paused) {
      this.clearAll();
      this.onFrameRendered?.(false, this.renderer.domElement);
    } else {
      this.lastTime = performance.now();
      this.lastScrollY = window.scrollY;
    }
  }

  private clearTargets(targets: THREE.WebGLRenderTarget[]) {
    for (const rt of targets) {
      this.renderer.setRenderTarget(rt);
      this.renderer.clear(true, false, false);
    }
  }

  public clearAll() {
    if (this.isDisposed) return;
    this.clearTargets([
      this.velA,
      this.velB,
      this.curlRT,
      this.divRT,
      this.pressA,
      this.pressB,
      this.dyeA,
      this.dyeB,
    ]);
    this.renderer.setRenderTarget(null);
    this.renderer.clear(true, false, false);
    this.pendingStrokes = [];
    this.activeSplashes = [];
    this.dyeLevel = 0;
    this.velCleared = true;
    this.dyeCleared = true;
  }

  private renderPass(mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.camera);
  }

  private startLoop() {
    const tick = (now: number) => {
      if (this.isDisposed) return;
      this.rafId = requestAnimationFrame(tick);

      // Clamped dt <= 50ms matching reference
      const dtMs = Math.min(50, Math.max(1, now - this.lastTime));
      const dt = dtMs / 1000;
      this.lastTime = now;

      if (this.isPaused || document.hidden) {
        return;
      }

      const sinceInput = (now - this.lastInputTime) / 1000;
      const decay = Math.exp(-dt / 1.6);
      this.dyeLevel *= decay;

      // Reference idle checks: still = 3s clears velocity; dye clears when level < 0.425
      if (sinceInput >= 3.0 && !this.velCleared && this.activeSplashes.length === 0) {
        this.clearTargets([this.velA, this.velB, this.curlRT, this.divRT, this.pressA, this.pressB]);
        this.velCleared = true;
      }

      if (this.dyeLevel < 0.425 && this.pendingStrokes.length === 0 && this.activeSplashes.length === 0) {
        if (!this.dyeCleared) {
          this.clearTargets([this.dyeA, this.dyeB]);
          this.renderer.setRenderTarget(null);
          this.renderer.clear(true, false, false);
          this.dyeCleared = true;
          this.dyeLevel = 0;
          this.onFrameRendered?.(false, this.renderer.domElement);
        }
        return;
      }

      // Anchor dye trails to page scroll position
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - this.lastScrollY;
      this.lastScrollY = currentScrollY;
      const shiftY = -scrollDelta / Math.max(1, this.cssH);

      // Advance active click splashes (0.22s duration)
      const isNarrow = this.cssW < 768;
      const mobileBlotScale = isNarrow ? 1.4 : 1;
      const activeSplashOut: { x: number; y: number; phase: number; progress: number; blotR: number; blotPeak: number }[] = [];

      for (let i = this.activeSplashes.length - 1; i >= 0; i--) {
        const sp = this.activeSplashes[i];
        sp.elapsed += dt;
        const p = Math.min(1, sp.elapsed / 0.22);
        const blotR =
          0.0866 *
          Math.pow(sp.strength, 1.28) *
          mobileBlotScale *
          (0.6 + 0.4 * Math.sqrt(p));
        const blotPeak = 0.72 * (1 - 0.28 * p) * Math.min(1, 0.72 + sp.strength * 0.35);
        activeSplashOut.push({
          x: sp.x,
          y: sp.y,
          phase: sp.phase,
          progress: p,
          blotR,
          blotPeak,
        });
        if (sp.elapsed >= 0.22) {
          this.activeSplashes.splice(i, 1);
        }
      }

      const strokeCount = Math.min(6, this.pendingStrokes.length);
      const splashCount = Math.min(4, activeSplashOut.length);

      // Populate velocity & dye stroke uniforms
      const velPos = this.velAdvectMat.uniforms.uStrokePos.value as THREE.Vector4[];
      const velVec = this.velAdvectMat.uniforms.uStrokeVel.value as THREE.Vector2[];
      const velRad = this.velAdvectMat.uniforms.uStrokeRadius.value as number[];
      const dyeRadii = this.dyePaintMat.uniforms.uStrokeRadii.value as THREE.Vector2[];
      const dyePeaks = this.dyePaintMat.uniforms.uStrokePeak.value as number[];

      for (let i = 0; i < strokeCount; i++) {
        const st = this.pendingStrokes[i];
        velPos[i].set(st.x0, st.y0, st.x1, st.y1);
        velVec[i].set(st.vx, st.vy);
        velRad[i] = st.velRadius;
        dyeRadii[i].set(st.dyeR0, st.dyeR1);
        dyePeaks[i] = st.dyePeak;
      }

      const velSplashPos = this.velAdvectMat.uniforms.uSplashPos.value as THREE.Vector4[];
      const dyeSplashPos = this.dyePaintMat.uniforms.uSplashPos.value as THREE.Vector4[];
      const dyeSplashPeak = this.dyePaintMat.uniforms.uSplashPeak.value as number[];

      for (let i = 0; i < splashCount; i++) {
        const sp = activeSplashOut[i];
        velSplashPos[i].set(sp.x, sp.y, sp.phase, sp.progress);
        dyeSplashPos[i].set(sp.x, sp.y, sp.phase, sp.blotR);
        dyeSplashPeak[i] = sp.blotPeak;
      }

      this.pendingStrokes.length = 0;

      // Velocity solve (skipped when cleared & no new inputs)
      const velActive = !this.velCleared || strokeCount > 0 || splashCount > 0;
      if (velActive) {
        this.velCleared = false;
        const dtFactor = Math.min(2, dt * 60);

        // Step 1: Advect + Drag-blended strokes + 5-lobed splashes
        this.velAdvectMat.uniforms.uVelocity.value = this.velA.texture;
        this.velAdvectMat.uniforms.uDt.value = dt;
        this.velAdvectMat.uniforms.uDissipation.value = Math.pow(0.94, dt * 60);
        this.velAdvectMat.uniforms.uDrag.value = 1 - Math.pow(1 - 0.85, dtFactor);
        this.velAdvectMat.uniforms.uStrokeCount.value = strokeCount;
        this.velAdvectMat.uniforms.uSplashCount.value = splashCount;
        this.velAdvectMat.uniforms.uSplashSpeed.value = 42 * dtFactor;
        this.renderPass(this.velAdvectMat, this.velB);
        [this.velA, this.velB] = [this.velB, this.velA];

        // Step 2: Curl
        this.curlMat.uniforms.uVelocity.value = this.velA.texture;
        this.renderPass(this.curlMat, this.curlRT);

        // Step 3: Vorticity Confinement
        this.vorticityMat.uniforms.uVelocity.value = this.velA.texture;
        this.vorticityMat.uniforms.uCurl.value = this.curlRT.texture;
        this.vorticityMat.uniforms.uDt.value = dt;
        this.renderPass(this.vorticityMat, this.velB);
        [this.velA, this.velB] = [this.velB, this.velA];

        // Step 4: Divergence
        this.divMat.uniforms.uVelocity.value = this.velA.texture;
        this.renderPass(this.divMat, this.divRT);

        // Step 5: Jacobi Pressure (uScale = 0.8 on iter 0, 1.0 thereafter)
        this.pressMat.uniforms.uDivergence.value = this.divRT.texture;
        for (let i = 0; i < this.jacobiIters; i++) {
          this.pressMat.uniforms.uPressure.value = this.pressA.texture;
          this.pressMat.uniforms.uScale.value = i === 0 ? 0.8 : 1.0;
          this.renderPass(this.pressMat, this.pressB);
          [this.pressA, this.pressB] = [this.pressB, this.pressA];
        }

        // Step 6: Gradient Projection
        this.gradMat.uniforms.uPressure.value = this.pressA.texture;
        this.gradMat.uniforms.uVelocity.value = this.velA.texture;
        this.renderPass(this.gradMat, this.velB);
        [this.velA, this.velB] = [this.velB, this.velA];
      }

      // Step 7: Dye Advection (cubic B-spline) + Scroll Shift + Decay + Max Paint
      this.dyePaintMat.uniforms.uDye.value = this.dyeA.texture;
      this.dyePaintMat.uniforms.uVelocity.value = this.velA.texture;
      this.dyePaintMat.uniforms.uDt.value = dt;
      this.dyePaintMat.uniforms.uDecay.value = decay;
      this.dyePaintMat.uniforms.uShiftY.value = shiftY;
      this.dyePaintMat.uniforms.uVelActive.value = velActive ? 1 : 0;
      this.dyePaintMat.uniforms.uStrokeCount.value = strokeCount;
      this.dyePaintMat.uniforms.uSplashCount.value = splashCount;
      this.renderPass(this.dyePaintMat, this.dyeB);
      [this.dyeA, this.dyeB] = [this.dyeB, this.dyeA];

      // Step 8: Composite to Screen Canvas
      this.renderer.setRenderTarget(null);
      this.renderer.clear(true, false, false);
      this.compositeMat.uniforms.uDye.value = this.dyeA.texture;
      this.renderPass(this.compositeMat, null);

      this.dyeCleared = false;
      this.onFrameRendered?.(true, this.renderer.domElement);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private disposeTargets() {
    const rts = [
      this.velA,
      this.velB,
      this.curlRT,
      this.divRT,
      this.pressA,
      this.pressB,
      this.dyeA,
      this.dyeB,
    ];
    for (const rt of rts) {
      rt?.dispose();
    }
  }

  public dispose() {
    this.isDisposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.disposeTargets();
    this.velAdvectMat.dispose();
    this.curlMat.dispose();
    this.vorticityMat.dispose();
    this.divMat.dispose();
    this.pressMat.dispose();
    this.gradMat.dispose();
    this.dyePaintMat.dispose();
    this.compositeMat.dispose();
    this.quad.geometry.dispose();
    this.renderer.dispose();
  }
}
