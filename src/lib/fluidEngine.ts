import * as THREE from "three";

export interface FluidEngineOptions {
  canvas: HTMLCanvasElement;
  onUnsupported?: () => void;
}

interface StrokeSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  vx: number;
  vy: number;
}

interface SplashBurst {
  x: number;
  y: number;
  seed: number;
}

const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// 2D velocity semi-Lagrangian advection + capsule strokes + 5-lobed radial click burst
const VELOCITY_ADVECT_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
uniform vec2 uAspect;
uniform float uDt;
uniform float uDissipation;
uniform float uMaxVelocity;

uniform int uStrokeCount;
uniform vec4 uStrokePos[8];
uniform vec2 uStrokeVel[8];
uniform float uVelRadius;

uniform int uSplashCount;
uniform vec3 uSplashes[4];
uniform float uSplashRadius;
uniform float uSplashStrength;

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
  vec2 advected = texture2D(uVelocity, prevUv).xy * uDissipation;

  // Inject capsule stroke velocities
  vec2 pAspect = vUv * uAspect;
  for (int i = 0; i < 8; i++) {
    if (i >= uStrokeCount) break;
    vec2 a = uStrokePos[i].xy * uAspect;
    vec2 b = uStrokePos[i].zw * uAspect;
    float d = distToSegment(pAspect, a, b);
    float w = exp(-(d * d) / max(1e-6, uVelRadius * uVelRadius));
    advected += uStrokeVel[i] * w;
  }

  // Inject 5-lobed swirling velocity bursts on click/tap
  for (int i = 0; i < 4; i++) {
    if (i >= uSplashCount) break;
    vec2 center = uSplashes[i].xy * uAspect;
    vec2 delta = pAspect - center;
    float r = length(delta);
    if (r < uSplashRadius * 3.0) {
      float angle = atan(delta.y, delta.x);
      float lobes = 1.0 + 0.42 * cos(5.0 * angle + uSplashes[i].z);
      float radial = exp(-(r * r) / max(1e-6, uSplashRadius * uSplashRadius)) * lobes;
      vec2 dir = r > 1e-5 ? delta / r : vec2(1.0, 0.0);
      vec2 swirl = vec2(-dir.y, dir.x);
      advected += (dir * 0.72 + swirl * 0.68) * radial * uSplashStrength;
    }
  }

  float speed = length(advected);
  if (speed > uMaxVelocity) {
    advected = (advected / speed) * uMaxVelocity;
  }

  gl_FragColor = vec4(advected, 0.0, 1.0);
}
`;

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

const CLEAR_PRESSURE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure;
uniform float uValue;
void main() {
  gl_FragColor = vec4(texture2D(uPressure, vUv).x * uValue, 0.0, 0.0, 1.0);
}
`;

const PRESSURE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;

void main() {
  float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture2D(uDivergence, vUv).x;
  float p = 0.25 * (L + R + B + T - div);
  gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
}
`;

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

// Scalar dye advection with 4-tap cubic B-spline velocity lookup, scroll anchoring,
// flat-topped max() stroke deposit, 3-harmonic click blot, and exponential decay (tau = 1.6s)
const DYE_PAINT_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uDye;
uniform sampler2D uVelocity;
uniform vec2 uVelTexelSize;
uniform vec2 uVelSize;
uniform vec2 uAspect;
uniform float uDt;
uniform float uDecayTau;
uniform float uScrollShiftY;

uniform int uStrokeCount;
uniform vec4 uStrokePos[8];
uniform float uDyeRadius;

uniform int uSplashCount;
uniform vec3 uSplashes[4];
uniform float uSplatRadius;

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

float distToSegment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float len2 = dot(ab, ab);
  if (len2 < 1e-8) return length(p - a);
  float t = clamp(dot(p - a, ab) / len2, 0.0, 1.0);
  return length(p - (a + ab * t));
}

void main() {
  vec2 vel = sampleBSplineVelocity(vUv);
  vec2 prevUv = vUv - vel * uDt * uVelTexelSize + vec2(0.0, uScrollShiftY);

  float dye = 0.0;
  if (prevUv.x >= 0.0 && prevUv.x <= 1.0 && prevUv.y >= 0.0 && prevUv.y <= 1.0) {
    dye = texture2D(uDye, prevUv).x;
  }

  // Exponential decay so thin tails drop below the 0.5 threshold first
  dye *= exp(-uDt / max(0.1, uDecayTau));

  vec2 pAspect = vUv * uAspect;

  // Flat-topped max() stroke deposit using exp(-q^4) profile
  for (int i = 0; i < 8; i++) {
    if (i >= uStrokeCount) break;
    vec2 a = uStrokePos[i].xy * uAspect;
    vec2 b = uStrokePos[i].zw * uAspect;
    float d = distToSegment(pAspect, a, b);
    float q = d / max(1e-5, uDyeRadius);
    float q2 = q * q;
    float stamp = exp(-(q2 * q2));
    dye = max(dye, stamp);
  }

  // 3-harmonic wavy splat blot on click
  for (int i = 0; i < 4; i++) {
    if (i >= uSplashCount) break;
    vec2 c = uSplashes[i].xy * uAspect;
    vec2 delta = pAspect - c;
    float r = length(delta);
    float angle = atan(delta.y, delta.x);
    float modR = uSplatRadius * (
      1.0
      + 0.16 * cos(3.0 * angle + uSplashes[i].z)
      + 0.10 * sin(5.0 * angle - uSplashes[i].z * 1.4)
      + 0.06 * cos(7.0 * angle + uSplashes[i].z * 0.7)
    );
    float q = r / max(1e-5, modR);
    float blot = exp(-q * 1.35);
    dye = max(dye, blot);
  }

  gl_FragColor = vec4(clamp(dye, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`;

// Crisp contour threshold (0.5) + analytic AA + directional wet specular sheen
const COMPOSITE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uDye;
uniform vec2 uDyeSize;
uniform vec2 uDyeTexelSize;
uniform float uLightTone; // 0.0 = #0B0F10 dark background, 1.0 = #F3F4F1 light background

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
  if (d < 0.04) discard;

  // Finite-difference gradient for crisp 1px analytic AA and upper-left wet sheen
  vec2 e = uDyeTexelSize * 1.5;
  float dx = sampleDyeBSpline(vUv + vec2(e.x, 0.0)) - sampleDyeBSpline(vUv - vec2(e.x, 0.0));
  float dy = sampleDyeBSpline(vUv + vec2(0.0, e.y)) - sampleDyeBSpline(vUv - vec2(0.0, e.y));
  vec2 grad = vec2(dx, dy);
  float gradLen = length(grad) + 1e-5;

  float aa = max(gradLen * 0.65, 0.014);
  float threshold = 0.5;
  float mask = smoothstep(threshold - aa, threshold + aa, d);
  if (mask <= 0.002) discard;

  // Inner contour band for wet specular rim facing upper-left [-0.6, 0.8]
  vec2 lightDir = normalize(vec2(-0.6, 0.8));
  float facing = clamp(dot(grad / gradLen, lightDir), 0.0, 1.0);
  float rimBand = smoothstep(0.50, 0.56, d) * (1.0 - smoothstep(0.66, 0.84, d));
  float sheen = rimBand * pow(facing, 1.6);

  // Restrained Emerald Green adapting cleanly across #0B0F10 dark and #F3F4F1 light surfaces
  vec3 emeraldOnDark = vec3(0.063, 0.725, 0.506);   // #10B981
  vec3 emeraldOnLight = vec3(0.051, 0.580, 0.408);  // #0D9468
  vec3 baseColor = mix(emeraldOnDark, emeraldOnLight, uLightTone);

  vec3 highlightTint = mix(vec3(0.48, 0.96, 0.78), vec3(0.82, 0.99, 0.92), uLightTone);
  vec3 finalColor = mix(baseColor, highlightTint, sheen * 0.45);

  gl_FragColor = vec4(finalColor, mask * mix(0.88, 0.84, uLightTone));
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
  private clearPressMat: THREE.ShaderMaterial;
  private pressMat: THREE.ShaderMaterial;
  private gradMat: THREE.ShaderMaterial;
  private dyePaintMat: THREE.ShaderMaterial;
  private compositeMat: THREE.ShaderMaterial;

  private pendingStrokes: StrokeSegment[] = [];
  private pendingSplashes: SplashBurst[] = [];

  private simWidth = 128;
  private simHeight = 128;
  private dyeWidth = 512;
  private dyeHeight = 512;

  private rafId: number | null = null;
  private lastTime = 0;
  private lastActivityTime = 0;
  private clearedAfterIdle = true;
  private lastScrollY = 0;
  private isPaused = false;
  private isDisposed = false;
  private lightToneTarget = 0;
  private lightToneCurrent = 0;

  constructor({ canvas, onUnsupported }: FluidEngineOptions) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;

    const gl = this.renderer.getContext();
    const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
    const hasFloat =
      isWebGL2
        ? Boolean(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))
        : Boolean(gl.getExtension("OES_texture_half_float"));

    if (!hasFloat) {
      onUnsupported?.();
    }

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const strokePosInit = Array.from({ length: 8 }, () => new THREE.Vector4());
    const strokeVelInit = Array.from({ length: 8 }, () => new THREE.Vector2());
    const splashInit = Array.from({ length: 4 }, () => new THREE.Vector3());

    this.velAdvectMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: VELOCITY_ADVECT_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uTexelSize: { value: new THREE.Vector2() },
        uAspect: { value: new THREE.Vector2(1, 1) },
        uDt: { value: 0.016 },
        uDissipation: { value: 0.94 },
        uMaxVelocity: { value: 2600 },
        uStrokeCount: { value: 0 },
        uStrokePos: { value: strokePosInit },
        uStrokeVel: { value: strokeVelInit },
        uVelRadius: { value: 0.032 },
        uSplashCount: { value: 0 },
        uSplashes: { value: splashInit },
        uSplashRadius: { value: 0.045 },
        uSplashStrength: { value: 36 },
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
        uCurlStrength: { value: 2.1 },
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

    this.clearPressMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: CLEAR_PRESSURE_FRAG,
      uniforms: {
        uPressure: { value: null },
        uValue: { value: 0.8 },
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
        uDecayTau: { value: 1.6 },
        uScrollShiftY: { value: 0 },
        uStrokeCount: { value: 0 },
        uStrokePos: { value: strokePosInit },
        uDyeRadius: { value: 0.025 },
        uSplashCount: { value: 0 },
        uSplashes: { value: splashInit },
        uSplatRadius: { value: 0.036 },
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
        uLightTone: { value: 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.velAdvectMat);
    this.scene.add(this.quad);

    this.lastScrollY = window.scrollY;
    this.resize(window.innerWidth, window.innerHeight);
    this.lastTime = performance.now();
    this.lastActivityTime = this.lastTime;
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
    const w = Math.max(1, viewportWidth);
    const h = Math.max(1, viewportHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);

    const aspect = w / h;
    const aspectVec = aspect >= 1 ? new THREE.Vector2(aspect, 1) : new THREE.Vector2(1, 1 / aspect);

    const simShort = 112;
    this.simWidth = aspect >= 1 ? Math.round(simShort * aspect) : simShort;
    this.simHeight = aspect >= 1 ? simShort : Math.round(simShort / aspect);

    const dyeMax = 960;
    const rawDyeW = Math.round(w * 0.5);
    const rawDyeH = Math.round(h * 0.5);
    const dyeScale = Math.min(1, dyeMax / Math.max(rawDyeW, rawDyeH, 1));
    this.dyeWidth = Math.max(64, Math.round(rawDyeW * dyeScale));
    this.dyeHeight = Math.max(64, Math.round(rawDyeH * dyeScale));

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
    this.divMat.uniforms.uTexelSize.value.copy(simTexel);
    this.pressMat.uniforms.uTexelSize.value.copy(simTexel);
    this.gradMat.uniforms.uTexelSize.value.copy(simTexel);

    this.dyePaintMat.uniforms.uVelTexelSize.value.copy(simTexel);
    this.dyePaintMat.uniforms.uVelSize.value.set(this.simWidth, this.simHeight);
    this.dyePaintMat.uniforms.uAspect.value.copy(aspectVec);

    this.compositeMat.uniforms.uDyeSize.value.set(this.dyeWidth, this.dyeHeight);
    this.compositeMat.uniforms.uDyeTexelSize.value.copy(dyeTexel);

    const isNarrow = w < 768;
    this.velAdvectMat.uniforms.uVelRadius.value = isNarrow ? 0.042 : 0.030;
    this.dyePaintMat.uniforms.uDyeRadius.value = isNarrow ? 0.032 : 0.022;
    this.dyePaintMat.uniforms.uSplatRadius.value = isNarrow ? 0.046 : 0.034;
  }

  public addStroke(x0: number, y0: number, x1: number, y1: number, dt: number) {
    if (this.isPaused || this.isDisposed) return;
    const safeDt = Math.max(dt, 0.004);
    const vx = ((x1 - x0) / safeDt) * 0.085;
    const vy = ((y1 - y0) / safeDt) * 0.085;
    if (this.pendingStrokes.length < 8) {
      this.pendingStrokes.push({ x0, y0, x1, y1, vx, vy });
    }
    this.lastActivityTime = performance.now();
    this.clearedAfterIdle = false;
  }

  public addSplash(x: number, y: number) {
    if (this.isPaused || this.isDisposed) return;
    if (this.pendingSplashes.length < 4) {
      this.pendingSplashes.push({ x, y, seed: Math.random() * Math.PI * 2 });
    }
    this.lastActivityTime = performance.now();
    this.clearedAfterIdle = false;
  }

  public setLightTone(isLight: boolean) {
    this.lightToneTarget = isLight ? 1 : 0;
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
    if (paused) {
      this.clearAll();
    } else {
      this.lastTime = performance.now();
      this.lastScrollY = window.scrollY;
    }
  }

  public clearAll() {
    if (this.isDisposed) return;
    const targets = [
      this.velA,
      this.velB,
      this.curlRT,
      this.divRT,
      this.pressA,
      this.pressB,
      this.dyeA,
      this.dyeB,
    ];
    for (const rt of targets) {
      this.renderer.setRenderTarget(rt);
      this.renderer.clear(true, false, false);
    }
    this.renderer.setRenderTarget(null);
    this.renderer.clear(true, false, false);
    this.pendingStrokes = [];
    this.pendingSplashes = [];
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

      const dt = Math.min(0.033, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      if (this.isPaused || document.hidden) {
        return;
      }

      // Clear GPU work after 3.2s of pointer inactivity
      if (now - this.lastActivityTime > 3200) {
        if (!this.clearedAfterIdle) {
          this.clearAll();
          this.clearedAfterIdle = true;
        }
        return;
      }

      // Smoothly interpolate dark/light tone
      this.lightToneCurrent += (this.lightToneTarget - this.lightToneCurrent) * Math.min(1, dt * 10);

      // Anchor trails to document scroll position
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - this.lastScrollY;
      this.lastScrollY = currentScrollY;
      const scrollShiftY = -scrollDelta / Math.max(1, window.innerHeight);

      // Populate stroke & splash uniforms
      const strokeCount = Math.min(8, this.pendingStrokes.length);
      const splashCount = Math.min(4, this.pendingSplashes.length);
      const posArr = this.velAdvectMat.uniforms.uStrokePos.value as THREE.Vector4[];
      const velArr = this.velAdvectMat.uniforms.uStrokeVel.value as THREE.Vector2[];
      const splashArr = this.velAdvectMat.uniforms.uSplashes.value as THREE.Vector3[];

      for (let i = 0; i < strokeCount; i++) {
        const s = this.pendingStrokes[i];
        posArr[i].set(s.x0, s.y0, s.x1, s.y1);
        velArr[i].set(s.vx, s.vy);
      }
      for (let i = 0; i < splashCount; i++) {
        const sp = this.pendingSplashes[i];
        splashArr[i].set(sp.x, sp.y, sp.seed);
      }
      this.pendingStrokes.length = 0;
      this.pendingSplashes.length = 0;

      // 1. Velocity Advect + Input Forces
      this.velAdvectMat.uniforms.uVelocity.value = this.velA.texture;
      this.velAdvectMat.uniforms.uDt.value = dt;
      this.velAdvectMat.uniforms.uStrokeCount.value = strokeCount;
      this.velAdvectMat.uniforms.uSplashCount.value = splashCount;
      this.renderPass(this.velAdvectMat, this.velB);
      [this.velA, this.velB] = [this.velB, this.velA];

      // 2. Curl + Vorticity Confinement
      this.curlMat.uniforms.uVelocity.value = this.velA.texture;
      this.renderPass(this.curlMat, this.curlRT);

      this.vorticityMat.uniforms.uVelocity.value = this.velA.texture;
      this.vorticityMat.uniforms.uCurl.value = this.curlRT.texture;
      this.vorticityMat.uniforms.uDt.value = dt;
      this.renderPass(this.vorticityMat, this.velB);
      [this.velA, this.velB] = [this.velB, this.velA];

      // 3. Divergence
      this.divMat.uniforms.uVelocity.value = this.velA.texture;
      this.renderPass(this.divMat, this.divRT);

      // 4. Pressure Clear + Jacobi Relaxation (5 iterations)
      this.clearPressMat.uniforms.uPressure.value = this.pressA.texture;
      this.renderPass(this.clearPressMat, this.pressB);
      [this.pressA, this.pressB] = [this.pressB, this.pressA];

      this.pressMat.uniforms.uDivergence.value = this.divRT.texture;
      for (let i = 0; i < 5; i++) {
        this.pressMat.uniforms.uPressure.value = this.pressA.texture;
        this.renderPass(this.pressMat, this.pressB);
        [this.pressA, this.pressB] = [this.pressB, this.pressA];
      }

      // 5. Gradient Projection
      this.gradMat.uniforms.uPressure.value = this.pressA.texture;
      this.gradMat.uniforms.uVelocity.value = this.velA.texture;
      this.renderPass(this.gradMat, this.velB);
      [this.velA, this.velB] = [this.velB, this.velA];

      // 6. Dye Advection + Flat-Topped Paint Deposit
      this.dyePaintMat.uniforms.uDye.value = this.dyeA.texture;
      this.dyePaintMat.uniforms.uVelocity.value = this.velA.texture;
      this.dyePaintMat.uniforms.uDt.value = dt;
      this.dyePaintMat.uniforms.uScrollShiftY.value = scrollShiftY;
      this.dyePaintMat.uniforms.uStrokeCount.value = strokeCount;
      this.dyePaintMat.uniforms.uSplashCount.value = splashCount;
      this.renderPass(this.dyePaintMat, this.dyeB);
      [this.dyeA, this.dyeB] = [this.dyeB, this.dyeA];

      // 7. Composite to Screen Canvas
      this.renderer.setRenderTarget(null);
      this.renderer.clear(true, false, false);
      this.compositeMat.uniforms.uDye.value = this.dyeA.texture;
      this.compositeMat.uniforms.uLightTone.value = this.lightToneCurrent;
      this.renderPass(this.compositeMat, null);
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
    this.clearPressMat.dispose();
    this.pressMat.dispose();
    this.gradMat.dispose();
    this.dyePaintMat.dispose();
    this.compositeMat.dispose();
    this.quad.geometry.dispose();
    this.renderer.dispose();
  }
}
