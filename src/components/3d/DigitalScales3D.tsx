import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioRig, drawBadgeCanvas, drawLcdCanvas } from './threeStudio';

export interface DigitalScales3DProps {
  mode: 'twin' | 'bakery' | 'compare';
  /** Twin mode: kg value (1..10) */
  kgValue?: number;
  /** Bakery mode: current grams in bowl, target grams */
  bakeryGrams?: number;
  bakeryTarget?: number;
  /** Compare mode: highlighted person */
  compareFocus?: 'shamim' | 'rehan' | null;
  className?: string;
}

export const DigitalScales3D: React.FC<DigitalScales3DProps> = ({
  mode,
  kgValue = 2,
  bakeryGrams = 0,
  bakeryTarget = 3500,
  compareFocus = null,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const propsRef = useRef({ mode, kgValue, bakeryGrams, bakeryTarget, compareFocus });
  const dirtyRef = useRef(true);

  useEffect(() => {
    propsRef.current = { mode, kgValue, bakeryGrams, bakeryTarget, compareFocus };
    dirtyRef.current = true;
  }, [mode, kgValue, bakeryGrams, bakeryTarget, compareFocus]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const camPos: [number, number, number] =
      mode === 'bakery' ? [0, 2.1, 4.9] : [0, 2.25, 6.2];
    const target: [number, number, number] =
      mode === 'bakery' ? [0, 0.82, 0] : [0, 0.72, 0];

    const rig = createStudioRig(container, {
      cameraPos: camPos,
      target,
      fov: 35,
      onContextLost: setContextLost,
    });
    if (!rig) return;

    const { scene, startLoop } = rig;

    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.45 });
    const trayMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 });
    const sackMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.86 });
    const cordMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
    const bowlOuterMat = new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.26, clearcoat: 0.65 });
    const flourMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
    const packetBlueMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.55 });
    const bagRoseMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.68 });
    const bagEmeraldMat = new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.68 });

    const buildDigitalScaleUnit = (xOffset: number) => {
      const unit = new THREE.Group();
      unit.position.x = xOffset;

      const body = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.36, 1.38), chassisMat);
      body.position.y = 0.18;
      body.castShadow = true;
      body.receiveShadow = true;
      unit.add(body);

      const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.24, 0.22), chassisMat);
      frontSlope.position.set(0, 0.14, 0.72);
      frontSlope.rotation.x = -0.38;
      unit.add(frontSlope);

      const lcdCanvas = document.createElement('canvas');
      lcdCanvas.width = 384;
      lcdCanvas.height = 176;
      const lcdTex = new THREE.CanvasTexture(lcdCanvas);
      lcdTex.colorSpace = THREE.SRGBColorSpace;
      lcdTex.anisotropy = 4;
      const lcdMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.16, 0.5),
        new THREE.MeshBasicMaterial({ map: lcdTex })
      );
      lcdMesh.position.set(0, 0.16, 0.84);
      lcdMesh.rotation.x = -0.38;
      unit.add(lcdMesh);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.12, 24), trayMat);
      stem.position.y = 0.4;
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.7, 0.08, 32), trayMat);
      pan.position.y = 0.48;
      pan.castShadow = true;
      pan.receiveShadow = true;
      unit.add(stem, pan);

      return { unit, lcdCanvas, lcdTex };
    };

    const buildSack = (mat: THREE.Material) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.72, 24), mat);
      body.position.y = 0.36;
      body.castShadow = true;
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), mat);
      top.scale.set(1, 0.48, 1);
      top.position.y = 0.7;
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 10, 20), cordMat);
      neck.rotation.x = Math.PI / 2;
      neck.position.y = 0.78;
      const frill = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.2, 16), mat);
      frill.rotation.x = Math.PI;
      frill.position.y = 0.9;
      g.add(body, top, neck, frill);

      const tagCanvas = document.createElement('canvas');
      tagCanvas.width = 256;
      tagCanvas.height = 136;
      const tagTex = new THREE.CanvasTexture(tagCanvas);
      tagTex.colorSpace = THREE.SRGBColorSpace;
      const tagPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.56, 0.3),
        new THREE.MeshBasicMaterial({ map: tagTex, transparent: true })
      );
      tagPlane.position.set(0, 0.38, 0.42);
      g.add(tagPlane);

      return { g, tagCanvas, tagTex };
    };

    // Build mode-specific objects
    const leftScale = buildDigitalScaleUnit(mode === 'bakery' ? 0 : -1.52);
    scene.add(leftScale.unit);

    const rightScale = buildDigitalScaleUnit(1.52);
    if (mode !== 'bakery') {
      scene.add(rightScale.unit);
    }

    // Twin mode sacks
    const twinLeftSack = buildSack(sackMat);
    twinLeftSack.g.position.y = 0.52;
    const twinRightSack = buildSack(sackMat);
    twinRightSack.g.position.y = 0.52;

    // Bakery bowl + rising flour mound
    const bakeryBowlGroup = new THREE.Group();
    bakeryBowlGroup.position.y = 0.52;
    const bowlWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.46, 0.62, 32, 1, true),
      bowlOuterMat
    );
    bowlWall.material.side = THREE.DoubleSide;
    bowlWall.position.y = 0.32;
    bowlWall.castShadow = true;
    const bowlBase = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), bowlOuterMat);
    bowlBase.rotation.x = -Math.PI / 2;
    bowlBase.position.y = 0.02;
    const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.036, 12, 36), bowlOuterMat);
    bowlRim.rotation.x = Math.PI / 2;
    bowlRim.position.y = 0.63;
    const flourMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55),
      flourMat
    );
    flourMound.position.y = 0.04;
    flourMound.scale.set(0.85, 0.2, 0.85);
    bakeryBowlGroup.add(bowlWall, bowlBase, bowlRim, flourMound);

    // Compare mode stacks (Shamim: 5kg + 50g tiny pouch | Rehan: 5kg + 500g big bag)
    const shamimSack = buildSack(bagEmeraldMat);
    shamimSack.g.position.set(-0.22, 0.52, 0);
    shamimSack.g.scale.setScalar(0.88);
    const tiny50g = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.18), packetBlueMat);
    tiny50g.position.set(0.42, 0.63, 0.08);
    tiny50g.castShadow = true;
    const tinyBadgeCanvas = document.createElement('canvas');
    tinyBadgeCanvas.width = 240;
    tinyBadgeCanvas.height = 130;
    const tinyBadgeTex = new THREE.CanvasTexture(tinyBadgeCanvas);
    tinyBadgeTex.colorSpace = THREE.SRGBColorSpace;
    drawBadgeCanvas(tinyBadgeCanvas, '50 g', 'Small', {
      bg: '#e0f2fe',
      fg: '#075985',
      subColor: '#0284c7',
      border: '#38bdf8',
    });
    tinyBadgeTex.needsUpdate = true;
    const tinyTag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.19),
      new THREE.MeshBasicMaterial({ map: tinyBadgeTex, transparent: true })
    );
    tinyTag.position.set(0.42, 0.64, 0.18);

    const rehanSack = buildSack(sackMat);
    rehanSack.g.position.set(-0.24, 0.52, 0);
    rehanSack.g.scale.setScalar(0.88);
    const big500g = buildSack(bagRoseMat);
    big500g.g.position.set(0.4, 0.52, 0.06);
    big500g.g.scale.setScalar(0.56);

    if (mode === 'twin') {
      leftScale.unit.add(twinLeftSack.g);
      rightScale.unit.add(twinRightSack.g);
    } else if (mode === 'bakery') {
      leftScale.unit.add(bakeryBowlGroup);
    } else if (mode === 'compare') {
      leftScale.unit.add(shamimSack.g, tiny50g, tinyTag);
      rightScale.unit.add(rehanSack.g, big500g.g);
    }

    let currFlourHeight = 0.05;
    let currTwinScale = 1;

    const cleanup = startLoop((delta, elapsed) => {
      const p = propsRef.current;

      if (dirtyRef.current) {
        dirtyRef.current = false;

        if (p.mode === 'twin') {
          const kg = p.kgValue ?? 2;
          drawLcdCanvas(leftScale.lcdCanvas, `${kg} kg`, 'Balance 1 (kg)', 'blue');
          drawLcdCanvas(rightScale.lcdCanvas, `${(kg * 1000).toLocaleString()} g`, 'Balance 2 (g)', 'green');
          leftScale.lcdTex.needsUpdate = true;
          rightScale.lcdTex.needsUpdate = true;

          drawBadgeCanvas(twinLeftSack.tagCanvas, `${kg} kg`, 'Bag A', {
            bg: '#eff6ff',
            fg: '#1e40af',
            subColor: '#2563eb',
            border: '#3b82f6',
          });
          drawBadgeCanvas(twinRightSack.tagCanvas, 'Same Bag', `${(kg * 1000).toLocaleString()} g`, {
            bg: '#ecfdf5',
            fg: '#065f46',
            subColor: '#059669',
            border: '#10b981',
          });
          twinLeftSack.tagTex.needsUpdate = true;
          twinRightSack.tagTex.needsUpdate = true;
        } else if (p.mode === 'bakery') {
          const bg = p.bakeryGrams ?? 0;
          const bt = p.bakeryTarget ?? 3500;
          const reached = bg === bt;
          drawLcdCanvas(
            leftScale.lcdCanvas,
            `${bg.toLocaleString()} g`,
            reached ? 'Exact Match!' : 'Grams Scale',
            reached ? 'green' : 'amber'
          );
          leftScale.lcdTex.needsUpdate = true;
        } else if (p.mode === 'compare') {
          drawLcdCanvas(
            leftScale.lcdCanvas,
            '5,050 g',
            'Shamim',
            p.compareFocus === 'shamim' ? 'blue' : 'green'
          );
          drawLcdCanvas(
            rightScale.lcdCanvas,
            '5,500 g',
            'Rehan',
            p.compareFocus === 'rehan' ? 'rose' : 'amber'
          );
          leftScale.lcdTex.needsUpdate = true;
          rightScale.lcdTex.needsUpdate = true;

          drawBadgeCanvas(shamimSack.tagCanvas, '5 kg', '5,000 g', {
            bg: '#ecfdf5',
            fg: '#065f46',
            subColor: '#059669',
            border: '#10b981',
          });
          drawBadgeCanvas(rehanSack.tagCanvas, '5 kg', '5,000 g', {
            bg: '#fffbeb',
            fg: '#78350f',
            subColor: '#b45309',
            border: '#d97706',
          });
          drawBadgeCanvas(big500g.tagCanvas, '500 g', '10x extra!', {
            bg: '#fff1f2',
            fg: '#9f1239',
            subColor: '#e11d48',
            border: '#f43f5e',
          });
          shamimSack.tagTex.needsUpdate = true;
          rehanSack.tagTex.needsUpdate = true;
          big500g.tagTex.needsUpdate = true;
        }
      }

      if (p.mode === 'twin') {
        const targetS = 0.8 + ((p.kgValue ?? 2) / 10) * 0.35;
        currTwinScale = THREE.MathUtils.damp(currTwinScale, targetS, 8, delta);
        twinLeftSack.g.scale.setScalar(currTwinScale);
        twinRightSack.g.scale.setScalar(currTwinScale);
      } else if (p.mode === 'bakery') {
        const ratio = THREE.MathUtils.clamp((p.bakeryGrams ?? 0) / Math.max(1, p.bakeryTarget ?? 3500), 0, 1);
        flourMound.visible = ratio > 0.001;
        const targetH = 0.16 + ratio * 0.72;
        currFlourHeight = THREE.MathUtils.damp(currFlourHeight, targetH, 9, delta);
        flourMound.scale.set(0.78 + ratio * 0.22, currFlourHeight, 0.78 + ratio * 0.22);
        flourMound.position.y = 0.06 + ratio * 0.22;
      } else if (p.mode === 'compare') {
        const sFocus = p.compareFocus === 'shamim' ? 1.05 : 1;
        const rFocus = p.compareFocus === 'rehan' ? 1.05 : 1;
        leftScale.unit.scale.setScalar(THREE.MathUtils.damp(leftScale.unit.scale.x, sFocus, 8, delta));
        rightScale.unit.scale.setScalar(THREE.MathUtils.damp(rightScale.unit.scale.x, rFocus, 8, delta));
        tiny50g.position.y = 0.63 + Math.sin(elapsed * 2.5) * 0.012;
      }
    });

    return cleanup;
  }, [mode]);

  if (contextLost) {
    return (
      <div className={`w-full h-full flex items-center justify-center text-slate-600 text-base ${className}`}>
        3D scale view paused — please refresh to restore WebGL.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-no-tap="true"
      className={`w-full h-full relative cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D digital weighing scales"
    />
  );
};
