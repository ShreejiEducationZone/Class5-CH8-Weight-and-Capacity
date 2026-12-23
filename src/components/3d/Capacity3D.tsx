import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioRig, drawBadgeCanvas } from './threeStudio';

export type JarSize = '1l' | '500ml' | '100ml';

export interface Capacity3DProps {
  mode: 'pour' | 'jars' | 'drums';
  /** Mode 'pour': current filled ml vs target max ml */
  filledMl?: number;
  maxMl?: number;
  pourCount?: number;
  /** Mode 'jars': graduated jars to display side by side */
  jars?: JarSize[];
  /** Mode 'drums': oil/milk/juice containers */
  containerCount?: number;
  containerVariant?: 'oil' | 'milk' | 'juice' | 'bucket';
  fillRatio?: number;
  perContainerLabel?: string;
  hideFilledMl?: boolean;
  className?: string;
}

function drawCylinderLabelTexture(
  title: string,
  sub?: string,
  accent: 'sky' | 'amber' | 'emerald' = 'sky'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 172;
  const palettes = {
    sky: { bg: '#f0f9ff', fg: '#0c4a6e', subColor: '#0284c7', border: '#38bdf8' },
    amber: { bg: '#fffbeb', fg: '#78350f', subColor: '#d97706', border: '#f59e0b' },
    emerald: { bg: '#ecfdf5', fg: '#064e3b', subColor: '#059669', border: '#10b981' },
  };
  drawBadgeCanvas(canvas, title, sub, palettes[accent]);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawGraduatedScaleTexture(size: JarSize): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle frosted panel for readable ticks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.roundRect(14, 18, 228, 348, 22);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();

    const ticks = size === '1l' ? 10 : size === '500ml' ? 5 : 4;
    const topY = 64;
    const botY = 330;
    for (let i = 0; i <= ticks; i++) {
      const y = botY - (i / ticks) * (botY - topY);
      const isTop = i === ticks;
      const isMid = i > 0 && i % 2 === 0;
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(isTop ? 98 : isMid ? 82 : 66, y);
      ctx.strokeStyle = isTop ? '#0369a1' : '#334155';
      ctx.lineWidth = isTop ? 5 : 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 38px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = size === '1l' ? '1 L' : size === '500ml' ? '500 ml' : '100 ml';
    ctx.fillText(label, 166, 122);

    ctx.fillStyle = '#0284c7';
    ctx.font = '600 22px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(size === '1l' ? '1,000 ml' : 'Full jar', 166, 168);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export const Capacity3D: React.FC<Capacity3DProps> = ({
  mode,
  filledMl = 0,
  maxMl = 1000,
  pourCount = 0,
  jars = ['1l', '500ml', '100ml'],
  containerCount = 7,
  containerVariant = 'oil',
  fillRatio = 0.72,
  perContainerLabel = '1 L 200 ml',
  hideFilledMl = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const jarsKey = jars.join(',');

  const propsRef = useRef({
    mode,
    filledMl,
    maxMl,
    pourCount,
    jars,
    containerCount,
    containerVariant,
    fillRatio,
    perContainerLabel,
    hideFilledMl,
  });

  useEffect(() => {
    propsRef.current = {
      mode,
      filledMl,
      maxMl,
      pourCount,
      jars,
      containerCount,
      containerVariant,
      fillRatio,
      perContainerLabel,
      hideFilledMl,
    };
  }, [mode, filledMl, maxMl, pourCount, jars, containerCount, containerVariant, fillRatio, perContainerLabel, hideFilledMl]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rig = createStudioRig(container, {
      cameraPos: mode === 'drums' ? [0, 2.7, 7.3] : [0, 2.1, 6.2],
      target: [0, 1.0, 0],
      fov: 35,
      onContextLost: setContextLost,
    });
    if (!rig) return;

    const { scene, startLoop } = rig;
    const root = new THREE.Group();
    scene.add(root);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.02,
      transmission: 0.45,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const glassRimMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.25, metalness: 0.1 });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.88,
    });
    const bottleMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.16,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.72,
    });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 });

    // State handles for animated frames
    let pourLiquidMesh: THREE.Mesh | null = null;
    let pourCapMesh: THREE.Mesh | null = null;
    let pourBottleGroup: THREE.Group | null = null;
    let pourBadgeCanvas: HTMLCanvasElement | null = null;
    let pourBadgeTex: THREE.CanvasTexture | null = null;
    let lastPourMl = -1;
    let lastHideFilledMl: boolean | null = null;
    let currentPourRatio = 0;
    let bottleDip = 0;

    const drumLiquids: { mesh: THREE.Mesh; maxH: number }[] = [];

    if (mode === 'pour') {
      // Main tall graduated measuring jug on right/center
      const jugGroup = new THREE.Group();
      jugGroup.position.set(0.65, 0.08, 0);
      root.add(jugGroup);

      const jugR = 0.78;
      const jugH = 2.05;
      const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(jugR + 0.06, jugR + 0.08, 0.1, 32), glassRimMat);
      baseDisc.position.y = 0.05;
      jugGroup.add(baseDisc);

      const wall = new THREE.Mesh(new THREE.CylinderGeometry(jugR, jugR, jugH, 32, 1, true), glassMat);
      wall.position.y = 0.1 + jugH / 2;
      jugGroup.add(wall);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(jugR, 0.032, 12, 32), glassRimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.1 + jugH;
      jugGroup.add(rim);

      // Liquid inside jug (scaled along Y from bottom)
      const liqGeo = new THREE.CylinderGeometry(jugR - 0.06, jugR - 0.06, 1, 28);
      liqGeo.translate(0, 0.5, 0);
      pourLiquidMesh = new THREE.Mesh(liqGeo, waterMat);
      pourLiquidMesh.position.y = 0.11;
      pourLiquidMesh.scale.y = 0.01;
      jugGroup.add(pourLiquidMesh);

      pourCapMesh = new THREE.Mesh(new THREE.CylinderGeometry(jugR - 0.06, jugR - 0.06, 0.03, 28), glassRimMat);
      pourCapMesh.position.y = 0.12;
      jugGroup.add(pourCapMesh);

      // Front readout badge on jug
      pourBadgeCanvas = document.createElement('canvas');
      pourBadgeCanvas.width = 420;
      pourBadgeCanvas.height = 180;
      pourBadgeTex = new THREE.CanvasTexture(pourBadgeCanvas);
      pourBadgeTex.colorSpace = THREE.SRGBColorSpace;
      pourBadgeTex.anisotropy = 4;
      const badgePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.12, 0.48),
        new THREE.MeshBasicMaterial({ map: pourBadgeTex, transparent: true })
      );
      badgePlane.position.set(0, 1.15, jugR + 0.05);
      jugGroup.add(badgePlane);

      // 500 ml refilling bottle on left
      pourBottleGroup = new THREE.Group();
      pourBottleGroup.position.set(-1.35, 0.82, 0);
      root.add(pourBottleGroup);

      const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.05, 24), bottleMat);
      bBody.castShadow = true;
      const bShoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.32, 0.28, 24), bottleMat);
      bShoulder.position.y = 0.66;
      const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 20), bottleMat);
      bNeck.position.y = 0.88;
      const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 20), capMat);
      bCap.position.y = 1.01;
      const bTex = drawCylinderLabelTexture('500 ml', 'Refill Bottle', 'sky');
      const bLabel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.44, 24, 1, true, -Math.PI * 0.4, Math.PI * 0.8),
        new THREE.MeshBasicMaterial({ map: bTex, transparent: true })
      );
      bLabel.position.y = 0.02;
      pourBottleGroup.add(bBody, bShoulder, bNeck, bCap, bLabel);
    } else if (mode === 'jars') {
      const specs: Record<JarSize, { r: number; h: number }> = {
        '1l': { r: 0.48, h: 1.95 },
        '500ml': { r: 0.4, h: 1.32 },
        '100ml': { r: 0.27, h: 0.72 },
      };

      const count = jars.length;
      const spacing = count >= 4 ? 1.18 : count === 3 ? 1.38 : 1.55;
      const startX = -((count - 1) * spacing) / 2;

      jars.forEach((jarSize, idx) => {
        const sp = specs[jarSize];
        const jGroup = new THREE.Group();
        jGroup.position.set(startX + idx * spacing, 0.1, 0);
        root.add(jGroup);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(sp.r + 0.04, sp.r + 0.05, 0.08, 26), glassRimMat);
        base.position.y = 0.04;
        jGroup.add(base);

        const liq = new THREE.Mesh(
          new THREE.CylinderGeometry(sp.r - 0.04, sp.r - 0.04, sp.h * 0.86, 24),
          waterMat
        );
        liq.position.y = 0.08 + (sp.h * 0.86) / 2;
        jGroup.add(liq);

        const wall = new THREE.Mesh(new THREE.CylinderGeometry(sp.r, sp.r, sp.h, 28, 1, true), glassMat);
        wall.position.y = 0.08 + sp.h / 2;
        jGroup.add(wall);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(sp.r, 0.024, 10, 28), glassRimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.08 + sp.h;
        jGroup.add(rim);

        const scaleTex = drawGraduatedScaleTexture(jarSize);
        const label = new THREE.Mesh(
          new THREE.PlaneGeometry(sp.r * 1.48, sp.h * 0.78),
          new THREE.MeshBasicMaterial({ map: scaleTex, transparent: true })
        );
        label.position.set(0, 0.08 + sp.h * 0.5, sp.r + 0.03);
        jGroup.add(label);
      });
    } else if (mode === 'drums') {
      const n = Math.max(1, Math.min(10, containerCount));
      const cols = n <= 5 ? n : Math.ceil(n / 2);
      const rows = n <= 5 ? 1 : 2;
      const spacingX = cols >= 5 ? 1.15 : 1.32;
      const spacingZ = 1.35;

      const bodyColor =
        containerVariant === 'oil'
          ? 0x334155
          : containerVariant === 'milk'
          ? 0xdbeafe
          : containerVariant === 'juice'
          ? 0xfef3c7
          : 0x0284c7;
      const liqColor =
        containerVariant === 'oil'
          ? 0xf59e0b
          : containerVariant === 'milk'
          ? 0xf8fafc
          : containerVariant === 'juice'
          ? 0xf97316
          : 0x38bdf8;

      const shellMat = new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 0.42,
        metalness: containerVariant === 'oil' ? 0.55 : 0.15,
        transparent: true,
        opacity: 0.78,
      });
      const ribMat = new THREE.MeshStandardMaterial({
        color: containerVariant === 'oil' ? 0x1e293b : 0x64748b,
        roughness: 0.35,
        metalness: 0.6,
      });
      const fillMat = new THREE.MeshPhysicalMaterial({
        color: liqColor,
        roughness: 0.2,
        clearcoat: 0.75,
      });

      const badgeTex = drawCylinderLabelTexture(
        perContainerLabel,
        containerVariant === 'oil'
          ? 'Each Drum'
          : containerVariant === 'milk'
          ? 'Each Vessel'
          : containerVariant === 'juice'
          ? 'Each Jug'
          : 'Each Bucket',
        containerVariant === 'oil' || containerVariant === 'juice' ? 'amber' : 'sky'
      );

      for (let i = 0; i < n; i++) {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const rowCount = r === rows - 1 ? n - r * cols : cols;
        const x = (c - (rowCount - 1) / 2) * spacingX;
        const z = (r - (rows - 1) / 2) * spacingZ;

        const g = new THREE.Group();
        g.position.set(x, 0.22, z);
        root.add(g);

        const drumH = 1.18;
        const drumR = 0.39;

        const liqGeo = new THREE.CylinderGeometry(drumR - 0.04, drumR - 0.04, 1, 22);
        liqGeo.translate(0, 0.5, 0);
        const liqMesh = new THREE.Mesh(liqGeo, fillMat);
        liqMesh.position.y = 0.04;
        liqMesh.scale.y = Math.max(0.05, fillRatio * (drumH - 0.1));
        g.add(liqMesh);
        drumLiquids.push({ mesh: liqMesh, maxH: drumH - 0.1 });

        const wall = new THREE.Mesh(new THREE.CylinderGeometry(drumR, drumR, drumH, 24, 1, true), shellMat);
        wall.position.y = drumH / 2;
        g.add(wall);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(drumR, drumR, 0.06, 24), ribMat);
        base.position.y = 0.03;
        g.add(base);

        const topRim = new THREE.Mesh(new THREE.TorusGeometry(drumR, 0.025, 10, 24), ribMat);
        topRim.rotation.x = Math.PI / 2;
        topRim.position.y = drumH;
        g.add(topRim);

        const midRim = new THREE.Mesh(new THREE.TorusGeometry(drumR + 0.008, 0.018, 10, 24), ribMat);
        midRim.rotation.x = Math.PI / 2;
        midRim.position.y = drumH * 0.52;
        g.add(midRim);

        if (i === 0) {
          const badge = new THREE.Mesh(
            new THREE.PlaneGeometry(0.95, 0.5),
            new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true })
          );
          badge.position.set(0, drumH + 0.36, 0.12);
          g.add(badge);
        }
      }
    }

    let lastPourCount = pourCount;

    const cleanup = startLoop((delta, elapsed) => {
      const p = propsRef.current;

      if (p.mode === 'pour' && pourLiquidMesh && pourCapMesh && pourBottleGroup && pourBadgeCanvas && pourBadgeTex) {
        const targetRatio = Math.max(0.02, Math.min(0.92, (p.filledMl / Math.max(1, p.maxMl)) * 0.88));
        currentPourRatio = THREE.MathUtils.damp(currentPourRatio, targetRatio, 6, delta);
        const h = currentPourRatio * 1.95;
        pourLiquidMesh.scale.y = Math.max(0.02, h);
        pourCapMesh.position.y = 0.11 + h;

        if (p.pourCount !== lastPourCount) {
          lastPourCount = p.pourCount;
          bottleDip = 1;
        }
        bottleDip = THREE.MathUtils.damp(bottleDip, 0, 5, delta);
        pourBottleGroup.position.y = 0.82 + bottleDip * 0.58 + Math.sin(elapsed * 1.8) * 0.03;
        pourBottleGroup.rotation.z = -bottleDip * 0.65;

        if (p.filledMl !== lastPourMl || p.hideFilledMl !== lastHideFilledMl) {
          lastPourMl = p.filledMl;
          lastHideFilledMl = p.hideFilledMl;
          const lVal = p.filledMl >= 1000 && p.filledMl % 1000 === 0 ? `= ${p.filledMl / 1000} L` : `${p.filledMl.toLocaleString()} ml`;
          const mainText = p.hideFilledMl
            ? `Pour ${p.pourCount} (${(p.filledMl / 1000).toFixed(1).replace('.0', '')} L)`
            : `${p.filledMl.toLocaleString()} ml`;
          const subText = p.hideFilledMl
            ? p.filledMl >= p.maxMl
              ? `${(p.maxMl / 1000).toFixed(0)} L Filled!`
              : `Target: ${(p.maxMl / 1000).toFixed(0)} L`
            : p.filledMl >= p.maxMl
            ? `${lVal} Target!`
            : `Target: ${(p.maxMl / 1000).toFixed(0)} L`;
          drawBadgeCanvas(
            pourBadgeCanvas,
            mainText,
            subText,
            p.filledMl >= p.maxMl
              ? { bg: '#ecfdf5', fg: '#065f46', subColor: '#059669', border: '#10b981' }
              : { bg: '#f0f9ff', fg: '#0c4a6e', subColor: '#0284c7', border: '#38bdf8' }
          );
          pourBadgeTex.needsUpdate = true;
        }
      }

      if (p.mode === 'drums' && drumLiquids.length > 0) {
        const targetFill = Math.max(0.05, Math.min(0.95, p.fillRatio));
        drumLiquids.forEach((d) => {
          d.mesh.scale.y = THREE.MathUtils.damp(d.mesh.scale.y, targetFill * d.maxH, 6, delta);
        });
      }

      if (p.mode === 'jars') {
        root.rotation.y = Math.sin(elapsed * 0.45) * 0.08;
      }
    });

    return cleanup;
  }, [mode, jarsKey, containerCount, containerVariant, perContainerLabel]);

  if (contextLost) {
    return (
      <div className={`w-full h-full flex items-center justify-center text-slate-600 text-base ${className}`}>
        3D capacity view paused — please refresh to restore WebGL.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-no-tap="true"
      className={`w-full h-full relative cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D capacity model"
    />
  );
};
