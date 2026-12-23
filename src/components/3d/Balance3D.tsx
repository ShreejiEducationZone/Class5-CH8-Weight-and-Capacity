import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioRig, drawBadgeCanvas } from './threeStudio';

export interface BalanceComparePair {
  leftText: string;
  rightText: string;
  leftG: number;
  rightG: number;
  revealed: boolean;
  status: 'idle' | 'pending' | 'correct' | 'wrong';
}

export interface Balance3DProps {
  mode: 'warmup' | 'match' | 'compare';
  /** For warmup: 'g' = 1 g paperclip, 'kg' = 1 kg sack */
  warmupRight?: 'g' | 'kg';
  /** For match: left sack kg value */
  leftKg?: number;
  /** For match: tested right sack grams (null if empty pan) */
  rightGrams?: number | null;
  /** Visual state of right match pan */
  matchStatus?: 'empty' | 'pending' | 'correct' | 'wrong';
  /** For compare: compare two expressions on the 3D balance */
  comparePair?: BalanceComparePair;
  className?: string;
}

export const Balance3D: React.FC<Balance3DProps> = ({
  mode,
  warmupRight = 'g',
  leftKg = 5,
  rightGrams = null,
  matchStatus = 'empty',
  comparePair,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const propsRef = useRef({ mode, warmupRight, leftKg, rightGrams, matchStatus, comparePair });
  const badgeDirtyRef = useRef(true);

  useEffect(() => {
    propsRef.current = { mode, warmupRight, leftKg, rightGrams, matchStatus, comparePair };
    badgeDirtyRef.current = true;
  }, [mode, warmupRight, leftKg, rightGrams, matchStatus, comparePair]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rig = createStudioRig(container, {
      cameraPos: [0, 2.35, 6.7],
      target: [0, 1.18, 0],
      fov: 35,
      onContextLost: setContextLost,
    });
    if (!rig) return;

    const { scene, startLoop } = rig;

    // Materials
    const walnutMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.62, metalness: 0.05 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.28, metalness: 0.82 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
    const panBrassMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.25,
      metalness: 0.78,
      side: THREE.DoubleSide,
    });
    const appleRedMat = new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const leafGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
    const paperclipMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.18, metalness: 0.92 });
    const burlapWarmMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.86, metalness: 0.02 });
    const burlapBlueMat = new THREE.MeshStandardMaterial({ color: 0xbfdbfe, roughness: 0.82, metalness: 0.02 });
    const burlapEmeraldMat = new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.82, metalness: 0.02 });
    const burlapRoseMat = new THREE.MeshStandardMaterial({ color: 0xfecdd3, roughness: 0.82, metalness: 0.02 });
    const cordRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 });

    // Base plinth
    const balanceRoot = new THREE.Group();
    scene.add(balanceRoot);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 1.25), walnutMat);
    plinth.position.y = 0.11;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    balanceRoot.add(plinth);

    const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 1.05), brassMat);
    brassTrim.position.y = 0.24;
    balanceRoot.add(brassTrim);

    // Pillar & decorative collar
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.95, 24), brassMat);
    pillar.position.y = 1.22;
    pillar.castShadow = true;
    balanceRoot.add(pillar);

    const pillarRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 14, 24), darkSteelMat);
    pillarRing.rotation.x = Math.PI / 2;
    pillarRing.position.y = 0.36;
    balanceRoot.add(pillarRing);

    const fulcrumHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 24), darkSteelMat);
    fulcrumHousing.rotation.x = Math.PI / 2;
    fulcrumHousing.position.y = 2.18;
    balanceRoot.add(fulcrumHousing);

    // Level indicator arc behind pointer
    const levelTick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.04), leafGreenMat);
    levelTick.position.set(0, 2.52, -0.05);
    balanceRoot.add(levelTick);

    // Pivoted Balance Beam
    const beamPivot = new THREE.Group();
    beamPivot.position.set(0, 2.18, 0);
    balanceRoot.add(beamPivot);

    const beamBar = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.11, 0.12), darkSteelMat);
    beamBar.castShadow = true;
    beamPivot.add(beamBar);

    const beamCapLeft = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), brassMat);
    beamCapLeft.position.set(-1.88, 0, 0);
    const beamCapRight = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), brassMat);
    beamCapRight.position.set(1.88, 0, 0);
    beamPivot.add(beamCapLeft, beamCapRight);

    // Pointer needle going up from fulcrum
    const pointerNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.36, 12), brassMat);
    pointerNeedle.position.set(0, 0.24, 0.03);
    beamPivot.add(pointerNeedle);

    // Helper to build a hanging pan assembly
    const buildPanAssembly = (xPos: number) => {
      const hanger = new THREE.Group();
      hanger.position.set(xPos, 0, 0);

      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 10, 18), brassMat);
      hook.position.set(0, -0.06, 0);
      hanger.add(hook);

      // 3 suspension rods
      const rodMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 });
      const rodGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.05, 8);
      [
        [0, -0.52, -0.38],
        [-0.34, -0.52, 0.22],
        [0.34, -0.52, 0.22],
      ].forEach(([rx, ry, rz]) => {
        const rod = new THREE.Mesh(rodGeo, rodMat);
        rod.position.set(rx * 0.52, ry, rz * 0.52);
        rod.lookAt(0, -0.06, 0);
        rod.rotateX(Math.PI / 2);
        hanger.add(rod);
      });

      // Brass dish
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.38, 0.14, 28),
        panBrassMat
      );
      dish.position.y = -1.04;
      dish.castShadow = true;
      dish.receiveShadow = true;
      hanger.add(dish);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.024, 12, 32), brassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.97;
      hanger.add(rim);

      return hanger;
    };

    const leftHanger = buildPanAssembly(-1.72);
    const rightHanger = buildPanAssembly(1.72);
    beamPivot.add(leftHanger, rightHanger);

    // Dynamic canvas badges for crisp labels on sacks/pans
    const leftCanvas = document.createElement('canvas');
    leftCanvas.width = 320;
    leftCanvas.height = 170;
    const leftTex = new THREE.CanvasTexture(leftCanvas);
    leftTex.colorSpace = THREE.SRGBColorSpace;
    const leftLabelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.46),
      new THREE.MeshBasicMaterial({ map: leftTex, transparent: true })
    );
    leftLabelMesh.position.set(0, -1.29, 0.52);
    leftHanger.add(leftLabelMesh);

    const rightCanvas = document.createElement('canvas');
    rightCanvas.width = 320;
    rightCanvas.height = 170;
    const rightTex = new THREE.CanvasTexture(rightCanvas);
    rightTex.colorSpace = THREE.SRGBColorSpace;
    const rightLabelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.48),
      new THREE.MeshBasicMaterial({ map: rightTex, transparent: true })
    );
    rightLabelMesh.position.set(0, -1.29, 0.52);
    rightHanger.add(rightLabelMesh);

    // --- LEFT PAN PAYLOADS ---
    // Warmup Apple (100 g)
    const appleGroup = new THREE.Group();
    appleGroup.position.set(0, -0.76, 0);
    const appleBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), appleRedMat);
    appleBody.scale.set(1.06, 0.94, 1.04);
    appleBody.castShadow = true;
    const appleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 10), walnutMat);
    appleStem.position.set(0, 0.24, 0);
    appleStem.rotation.z = -0.2;
    const appleLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), leafGreenMat);
    appleLeaf.scale.set(1.4, 0.28, 0.8);
    appleLeaf.position.set(0.08, 0.26, 0);
    appleLeaf.rotation.z = 0.4;
    appleGroup.add(appleBody, appleStem, appleLeaf);
    leftHanger.add(appleGroup);

    // Helper to build a plump tied 3D sack
    const buildSackGroup = (mat: THREE.Material) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.52, 22), mat);
      body.position.y = 0.26;
      body.castShadow = true;
      const topBulge = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), mat);
      topBulge.scale.set(1, 0.5, 1);
      topBulge.position.y = 0.5;
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 20), cordRedMat);
      neck.rotation.x = Math.PI / 2;
      neck.position.y = 0.56;
      const frill = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 14), mat);
      frill.rotation.x = Math.PI;
      frill.position.y = 0.65;
      g.add(body, topBulge, neck, frill);
      return g;
    };

    // Left Match Sack
    const leftSackGroup = buildSackGroup(burlapWarmMat);
    leftSackGroup.position.set(0, -0.96, 0);
    leftHanger.add(leftSackGroup);

    // --- RIGHT PAN PAYLOADS ---
    // Warmup 1 g Paperclip
    const clipGroup = new THREE.Group();
    clipGroup.position.set(0, -0.92, 0);
    const clipOuter = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 10, 24), paperclipMat);
    clipOuter.rotation.x = Math.PI / 2;
    clipOuter.scale.set(1.75, 0.65, 1);
    const clipInner = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 20), paperclipMat);
    clipInner.rotation.x = Math.PI / 2;
    clipInner.scale.set(1.5, 0.55, 1);
    clipGroup.add(clipOuter, clipInner);
    rightHanger.add(clipGroup);

    // Right 1 kg / Match Sack
    const rightSackGroup = buildSackGroup(burlapEmeraldMat);
    rightSackGroup.position.set(0, -0.96, 0);
    rightHanger.add(rightSackGroup);

    let currentAngle = 0;
    let rightSackScale = 1;

    const cleanup = startLoop((delta, elapsed) => {
      const p = propsRef.current;

      // Toggle visibility cleanly
      const isWarmup = p.mode === 'warmup';
      const isCompare = p.mode === 'compare';
      appleGroup.visible = isWarmup;
      leftSackGroup.visible = !isWarmup;

      clipGroup.visible = isWarmup && p.warmupRight === 'g';
      rightSackGroup.visible =
        (isWarmup && p.warmupRight === 'kg') ||
        (p.mode === 'match' && p.rightGrams !== null) ||
        isCompare;

      // Update sack material color based on state
      if (isCompare && p.comparePair) {
        const bodyMesh = rightSackGroup.children[0] as THREE.Mesh;
        const topMesh = rightSackGroup.children[1] as THREE.Mesh;
        const frillMesh = rightSackGroup.children[3] as THREE.Mesh;
        const mat =
          p.comparePair.status === 'correct'
            ? burlapEmeraldMat
            : p.comparePair.status === 'wrong'
            ? burlapRoseMat
            : burlapBlueMat;
        bodyMesh.material = mat;
        topMesh.material = mat;
        frillMesh.material = mat;
      } else if (!isWarmup) {
        const bodyMesh = rightSackGroup.children[0] as THREE.Mesh;
        const topMesh = rightSackGroup.children[1] as THREE.Mesh;
        const frillMesh = rightSackGroup.children[3] as THREE.Mesh;
        const mat =
          p.matchStatus === 'correct'
            ? burlapEmeraldMat
            : p.matchStatus === 'wrong'
            ? burlapRoseMat
            : burlapBlueMat;
        bodyMesh.material = mat;
        topMesh.material = mat;
        frillMesh.material = mat;
      } else {
        const bodyMesh = rightSackGroup.children[0] as THREE.Mesh;
        const topMesh = rightSackGroup.children[1] as THREE.Mesh;
        const frillMesh = rightSackGroup.children[3] as THREE.Mesh;
        bodyMesh.material = burlapEmeraldMat;
        topMesh.material = burlapEmeraldMat;
        frillMesh.material = burlapEmeraldMat;
      }

      // Redraw canvas badges only when props change
      if (badgeDirtyRef.current) {
        badgeDirtyRef.current = false;
        if (isWarmup) {
          drawBadgeCanvas(leftCanvas, '100 g', 'Apple', {
            bg: '#fef2f2',
            fg: '#991b1b',
            subColor: '#dc2626',
            border: '#ef4444',
          });
          if (p.warmupRight === 'g') {
            drawBadgeCanvas(rightCanvas, '1 g', 'Paperclip', {
              bg: '#fffbeb',
              fg: '#92400e',
              subColor: '#d97706',
              border: '#f59e0b',
            });
          } else {
            drawBadgeCanvas(rightCanvas, '1 kg', '1,000 g Sack', {
              bg: '#ecfdf5',
              fg: '#065f46',
              subColor: '#059669',
              border: '#10b981',
            });
          }
        } else if (isCompare && p.comparePair) {
          const cp = p.comparePair;
          drawBadgeCanvas(
            leftCanvas,
            cp.leftText,
            cp.revealed ? `${cp.leftG.toLocaleString()} g` : 'Left Pan',
            {
              bg: '#fffbeb',
              fg: '#78350f',
              subColor: '#b45309',
              border: '#d97706',
            }
          );
          const rPalette =
            cp.status === 'correct'
              ? { bg: '#ecfdf5', fg: '#065f46', subColor: '#059669', border: '#10b981' }
              : cp.status === 'wrong'
              ? { bg: '#fff1f2', fg: '#9f1239', subColor: '#e11d48', border: '#f43f5e' }
              : { bg: '#eff6ff', fg: '#1e40af', subColor: '#2563eb', border: '#3b82f6' };
          drawBadgeCanvas(
            rightCanvas,
            cp.rightText,
            cp.revealed ? `${cp.rightG.toLocaleString()} g` : 'Right Pan',
            rPalette
          );
        } else {
          drawBadgeCanvas(leftCanvas, `${p.leftKg} kg`, 'Target Bag', {
            bg: '#fffbeb',
            fg: '#78350f',
            subColor: '#b45309',
            border: '#d97706',
          });
          if (p.rightGrams === null) {
            drawBadgeCanvas(rightCanvas, '? g', 'Pick a bag', {
              bg: '#f8fafc',
              fg: '#475569',
              subColor: '#64748b',
              border: '#cbd5e1',
            });
          } else {
            const palette =
              p.matchStatus === 'correct'
                ? { bg: '#ecfdf5', fg: '#065f46', subColor: '#059669', border: '#10b981' }
                : p.matchStatus === 'wrong'
                ? { bg: '#fff1f2', fg: '#9f1239', subColor: '#e11d48', border: '#f43f5e' }
                : { bg: '#eff6ff', fg: '#1e40af', subColor: '#2563eb', border: '#3b82f6' };
            drawBadgeCanvas(
              rightCanvas,
              `${p.rightGrams.toLocaleString()} g`,
              p.matchStatus === 'correct' ? 'Balanced!' : 'Testing...',
              palette
            );
          }
        }
        leftTex.needsUpdate = true;
        rightTex.needsUpdate = true;
      }

      // Compute physics tilt angle (positive rotation.z raises right, lowers left!)
      let targetAngle = 0;
      if (isWarmup) {
        targetAngle = p.warmupRight === 'g' ? 0.24 : -0.26;
      } else if (isCompare && p.comparePair) {
        if (!p.comparePair.revealed && p.comparePair.status !== 'correct') {
          targetAngle = 0;
        } else if (p.comparePair.leftG > p.comparePair.rightG) {
          targetAngle = 0.2;
        } else if (p.comparePair.leftG < p.comparePair.rightG) {
          targetAngle = -0.2;
        } else {
          targetAngle = 0;
        }
      } else {
        const targetG = p.leftKg * 1000;
        const rG = p.rightGrams ?? 0;
        if (p.rightGrams === null) {
          targetAngle = 0.22; // left heavy
        } else if (rG === targetG) {
          targetAngle = 0;
        } else if (rG < targetG) {
          targetAngle = 0.19; // left heavier
        } else {
          targetAngle = -0.19; // right heavier
        }
      }

      const idleBreath = Math.sin(elapsed * 1.4) * 0.008;
      currentAngle = THREE.MathUtils.damp(currentAngle, targetAngle + idleBreath, 6.5, delta);
      beamPivot.rotation.z = currentAngle;
      // Keep hangers vertical under gravity!
      leftHanger.rotation.z = -currentAngle;
      rightHanger.rotation.z = -currentAngle;

      const targetSackScale = isWarmup || isCompare || p.rightGrams !== null ? 1 : 0.01;
      rightSackScale = THREE.MathUtils.damp(rightSackScale, targetSackScale, 10, delta);
      rightSackGroup.scale.setScalar(rightSackScale);
    });

    return cleanup;
  }, []);

  if (contextLost) {
    return (
      <div className={`w-full h-full flex items-center justify-center text-slate-600 text-base ${className}`}>
        3D balance view paused — please refresh to restore WebGL.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-no-tap="true"
      className={`w-full h-full relative cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D pan balance scale"
    />
  );
};
