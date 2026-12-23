import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat) return;
        for (const key of Object.keys(mat)) {
          const val = (mat as unknown as Record<string, unknown>)[key];
          if (val && typeof val === 'object' && 'isTexture' in val && typeof (val as THREE.Texture).dispose === 'function') {
            (val as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      });
    }
  });
}

export function makeRadialShadowTexture(color = '15, 23, 42', maxAlpha = 0.24): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, `rgba(${color}, ${maxAlpha})`);
    grad.addColorStop(0.55, `rgba(${color}, ${maxAlpha * 0.42})`);
    grad.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function drawBadgeCanvas(
  canvas: HTMLCanvasElement,
  title: string,
  subtitle?: string,
  opts?: {
    bg?: string;
    fg?: string;
    subColor?: string;
    border?: string;
  }
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const bg = opts?.bg ?? '#fffbeb';
  const fg = opts?.fg ?? '#78350f';
  const subColor = opts?.subColor ?? '#b45309';
  const border = opts?.border ?? '#d97706';

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 20);
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.strokeStyle = border;
  ctx.stroke();

  const maxTextW = Math.max(80, w - 40);
  const fitFont = (text: string, startPx: number, minPx: number, weight: string) => {
    let px = startPx;
    while (px > minPx) {
      ctx.font = `${weight} ${px}px Inter, system-ui, -apple-system, sans-serif`;
      if (ctx.measureText(text).width <= maxTextW) break;
      px -= 2;
    }
    ctx.font = `${weight} ${px}px Inter, system-ui, -apple-system, sans-serif`;
  };

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (subtitle) {
    fitFont(title, 50, 22, '700');
    ctx.fillText(title, w / 2, h * 0.4);
    ctx.fillStyle = subColor;
    fitFont(subtitle, 26, 15, '600');
    ctx.fillText(subtitle, w / 2, h * 0.72);
  } else {
    fitFont(title, 56, 24, '700');
    ctx.fillText(title, w / 2, h * 0.52);
  }
}

export function makeBadgeTexture(
  title: string,
  subtitle?: string,
  opts?: { bg?: string; fg?: string; subColor?: string; border?: string }
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 170;
  drawBadgeCanvas(canvas, title, subtitle, opts);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function drawLcdCanvas(
  canvas: HTMLCanvasElement,
  valueText: string,
  unitTag: string,
  accent: 'green' | 'blue' | 'amber' | 'rose' = 'green'
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const palettes = {
    green: { bg: '#ecfccb', border: '#65a30d', text: '#0f172a', tag: '#3f6212' },
    blue: { bg: '#e0f2fe', border: '#0284c7', text: '#0f172a', tag: '#0369a1' },
    amber: { bg: '#fef3c7', border: '#d97706', text: '#0f172a', tag: '#92400e' },
    rose: { bg: '#ffe4e6', border: '#e11d48', text: '#881337', tag: '#be123c' },
  };
  const pal = palettes[accent];

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = pal.bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 16);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = pal.border;
  ctx.stroke();

  ctx.fillStyle = pal.text;
  ctx.font = '700 72px Inter, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(valueText, w / 2, h * 0.46);

  ctx.fillStyle = pal.tag;
  ctx.font = '600 24px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText(unitTag, w / 2, h * 0.8);
}

export function drawDialFaceCanvas(
  canvas: HTMLCanvasElement,
  maxKg: number,
  options?: {
    guideGrams?: number | null;
    userGrams?: number | null;
    showGuideSector?: boolean;
  }
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size * 0.43;

  ctx.clearRect(0, 0, size, size);

  // Cream dial face
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#d97706';
  ctx.stroke();

  const maxGrams = maxKg * 1000;
  const isOneKg = maxKg === 1;
  const totalTicks = isOneKg ? 20 : maxKg * 10;
  const majorEvery = isOneKg ? 5 : 10;
  const midEvery = isOneKg ? -1 : 5;

  // Optional swept sector guide
  if (options?.showGuideSector && options.guideGrams && options.guideGrams > 0) {
    const endAngle = -Math.PI / 2 + (options.guideGrams / maxGrams) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rOuter - 4, -Math.PI / 2, endAngle);
    ctx.closePath();
    ctx.fillStyle = 'rgba(37, 99, 235, 0.14)';
    ctx.fill();
  }

  // Optional user needle guide arc
  if (options?.userGrams && options.userGrams > 0 && options.userGrams <= maxGrams) {
    const uEnd = -Math.PI / 2 + (options.userGrams / maxGrams) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter - 2, -Math.PI / 2, uEnd);
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.42)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Tick marks
  for (let i = 0; i < totalTicks; i++) {
    const deg = (i / totalTicks) * 360;
    const rad = (deg * Math.PI) / 180;
    const isMajor = i % majorEvery === 0;
    const isMid = midEvery > 0 && i % midEvery === 0 && !isMajor;
    const len = isMajor ? 34 : isMid ? 24 : 15;
    const x1 = cx + rOuter * Math.sin(rad);
    const y1 = cy - rOuter * Math.cos(rad);
    const x2 = cx + (rOuter - len) * Math.sin(rad);
    const y2 = cy - (rOuter - len) * Math.cos(rad);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = isMajor ? '#0f172a' : isMid ? '#2563eb' : '#64748b';
    ctx.lineWidth = isMajor ? 6 : isMid ? 4 : 2.5;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Dial labels
  const labels = isOneKg
    ? [
        { deg: 0, text: '1 kg', sub: '0' },
        { deg: 90, text: '250 g' },
        { deg: 180, text: '500 g' },
        { deg: 270, text: '750 g' },
      ]
    : Array.from({ length: maxKg }, (_, k) => ({
        deg: (k / maxKg) * 360,
        text: k === 0 ? `${maxKg} kg` : `${k} kg`,
        sub: k === 0 ? '0' : undefined,
      }));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  labels.forEach((lbl) => {
    const rad = (lbl.deg * Math.PI) / 180;
    const lr = lbl.deg === 0 ? rOuter - 74 : rOuter - 68;
    const lx = cx + lr * Math.sin(rad);
    const ly = cy - lr * Math.cos(rad);
    if (lbl.sub) {
      ctx.fillStyle = '#dc2626';
      ctx.font = '700 28px Inter, system-ui, -apple-system, sans-serif';
      ctx.fillText(lbl.sub, cx, cy - rOuter + 50);
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 32px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(lbl.text, lx, lbl.sub ? ly + 18 : ly);
  });

  // Subtle tick step label at bottom of dial (only shown when Tick Guide or solved)
  if (options?.showGuideSector) {
    ctx.fillStyle = '#1d4ed8';
    ctx.font = '700 24px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(`1 tick = ${isOneKg ? '50 g' : '100 g'}`, cx, cy + rOuter * 0.44);
  }
}

export interface StudioRig {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  isSoftwareGl: boolean;
  startLoop: (onFrame: (delta: number, elapsed: number) => void) => () => void;
}

export function createStudioRig(
  container: HTMLElement,
  opts?: {
    cameraPos?: [number, number, number];
    target?: [number, number, number];
    fov?: number;
    minDistance?: number;
    maxDistance?: number;
    maxPolarAngle?: number;
    minPolarAngle?: number;
    enableZoom?: boolean;
    showFloorShadow?: boolean;
    onContextLost?: (lost: boolean) => void;
  }
): StudioRig | null {
  const isSoftwareGl = detectSoftwareGl();
  const readUnscaledSize = () => {
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (cw > 0 && ch > 0) {
      return { w: Math.max(120, Math.floor(cw)), h: Math.max(120, Math.floor(ch)) };
    }
    const rect = container.getBoundingClientRect();
    return {
      w: Math.max(120, Math.floor(rect.width || 480)),
      h: Math.max(120, Math.floor(rect.height || 360)),
    };
  };

  const { w: initW, h: initH } = readUnscaledSize();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setSize(initW, initH, false);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  container.innerHTML = '';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const handleLost = (e: Event) => {
    e.preventDefault();
    opts?.onContextLost?.(true);
  };
  const handleRestored = () => {
    opts?.onContextLost?.(false);
  };
  renderer.domElement.addEventListener('webglcontextlost', handleLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts?.fov ?? 36, initW / initH, 0.1, 60);
  const camPos = opts?.cameraPos ?? [0, 2.2, 6.4];
  const targetPos = opts?.target ?? [0, 0.85, 0];
  camera.position.set(camPos[0], camPos[1], camPos[2]);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(targetPos[0], targetPos[1], targetPos[2]);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = opts?.enableZoom ?? false;
  controls.minDistance = opts?.minDistance ?? 3.2;
  controls.maxDistance = opts?.maxDistance ?? 11;
  controls.minPolarAngle = opts?.minPolarAngle ?? Math.PI * 0.14;
  controls.maxPolarAngle = opts?.maxPolarAngle ?? Math.PI * 0.48;
  controls.update();

  // Studio environment
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Three-point lighting
  const hemi = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
  keyLight.position.set(4.2, 6.5, 5.0);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.72);
  rimLight.position.set(-4.5, 3.2, -3.5);
  scene.add(rimLight);

  if (opts?.showFloorShadow) {
    const floorGeo = new THREE.CircleGeometry(7, 48);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
  }

  const ro = new ResizeObserver(() => {
    const { w, h } = readUnscaledSize();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  ro.observe(container);

  const startLoop = (onFrame: (delta: number, elapsed: number) => void) => {
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 70);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 70);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      controls.update();
      onFrame(delta, elapsed);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  };

  return {
    scene,
    camera,
    renderer,
    controls,
    isSoftwareGl,
    startLoop,
  };
}
