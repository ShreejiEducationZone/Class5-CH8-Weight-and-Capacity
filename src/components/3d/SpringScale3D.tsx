import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioRig, drawBadgeCanvas, drawDialFaceCanvas } from './threeStudio';

export interface SpringScale3DProps {
  maxKg: number;
  /** Target weight shown by the crimson needle (or main needle in warmup) */
  targetGrams: number;
  /** Optional blue explorer needle controlled by learner during play */
  userGrams?: number | null;
  /** Whether the tick guide sector is highlighted */
  showGuide?: boolean;
  /** Verified emerald highlight state */
  isSolved?: boolean;
  className?: string;
}

export const SpringScale3D: React.FC<SpringScale3DProps> = ({
  maxKg,
  targetGrams,
  userGrams = null,
  showGuide = false,
  isSolved = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const propsRef = useRef({ maxKg, targetGrams, userGrams, showGuide, isSolved });
  const dialDirtyRef = useRef(true);

  useEffect(() => {
    propsRef.current = { maxKg, targetGrams, userGrams, showGuide, isSolved };
    dialDirtyRef.current = true;
  }, [maxKg, targetGrams, userGrams, showGuide, isSolved]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rig = createStudioRig(container, {
      cameraPos: [0, 1.35, 5.1],
      target: [0, 1.05, 0],
      fov: 35,
      onContextLost: setContextLost,
    });
    if (!rig) return;

    const { scene, startLoop } = rig;

    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.25, metalness: 0.82 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
    const blueNeedleMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.28 });
    const emeraldNeedleMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.28 });
    const burlapMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.86 });
    const cordMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 });

    const scaleGroup = new THREE.Group();
    scene.add(scaleGroup);

    // Top suspension ring + collar
    const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.038, 12, 28), chromeMat);
    topRing.position.set(0, 2.52, 0);
    scaleGroup.add(topRing);

    const topStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.18, 18), brassMat);
    topStem.position.set(0, 2.28, 0);
    scaleGroup.add(topStem);

    // Dial drum casing (back & bezel)
    const dialCenterY = 1.48;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.24, 48), brassMat);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(0, dialCenterY, -0.02);
    drum.castShadow = true;
    scaleGroup.add(drum);

    const frontBezel = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.055, 16, 48), brassMat);
    frontBezel.position.set(0, dialCenterY, 0.11);
    scaleGroup.add(frontBezel);

    // Canvas-textured Dial Face
    const dialCanvas = document.createElement('canvas');
    dialCanvas.width = 768;
    dialCanvas.height = 768;
    const dialTex = new THREE.CanvasTexture(dialCanvas);
    dialTex.colorSpace = THREE.SRGBColorSpace;
    dialTex.anisotropy = 4;

    const faceDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.81, 48),
      new THREE.MeshBasicMaterial({ map: dialTex })
    );
    faceDisc.position.set(0, dialCenterY, 0.112);
    scaleGroup.add(faceDisc);

    // Main Target Pointer Needle (Red, turns Emerald when solved)
    const targetNeedlePivot = new THREE.Group();
    targetNeedlePivot.position.set(0, dialCenterY, 0.13);
    const needleShaft = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.56, 0.018), darkSteelMat);
    needleShaft.position.y = 0.2;
    const needleTip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 12), crimsonMat);
    needleTip.position.y = 0.54;
    targetNeedlePivot.add(needleShaft, needleTip);
    scaleGroup.add(targetNeedlePivot);

    // Optional Blue Explorer Needle (for Play Tick-Calibration mode)
    const userNeedlePivot = new THREE.Group();
    userNeedlePivot.position.set(0, dialCenterY, 0.15);
    const userShaft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.52, 0.018), blueNeedleMat);
    userShaft.position.y = 0.18;
    const userTip = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.14, 12), blueNeedleMat);
    userTip.position.y = 0.49;
    userNeedlePivot.add(userShaft, userTip);
    scaleGroup.add(userNeedlePivot);

    // Center hub cap
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.055, 20), darkSteelMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, dialCenterY, 0.14);
    scaleGroup.add(hub);

    // Lower hook & hanging load assembly
    const bottomStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 16), chromeMat);
    bottomStem.position.set(0, 0.56, 0);
    scaleGroup.add(bottomStem);

    const loadGroup = new THREE.Group();
    loadGroup.position.set(0, 0.48, 0);
    scaleGroup.add(loadGroup);

    const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 10, 20, Math.PI * 1.4), chromeMat);
    hookCurve.rotation.z = Math.PI * 0.75;
    hookCurve.position.set(0, -0.05, 0);
    loadGroup.add(hookCurve);

    // Hanging burlap weight bag
    const bagStrap = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 10, 20), cordMat);
    bagStrap.position.set(0, -0.14, 0);
    loadGroup.add(bagStrap);

    const bagBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.46, 22), burlapMat);
    bagBody.position.set(0, -0.44, 0);
    bagBody.castShadow = true;
    const bagTop = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), burlapMat);
    bagTop.scale.set(1, 0.45, 1);
    bagTop.position.set(0, -0.22, 0);
    const bagNeck = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.026, 10, 20), cordMat);
    bagNeck.rotation.x = Math.PI / 2;
    bagNeck.position.set(0, -0.18, 0);
    loadGroup.add(bagBody, bagTop, bagNeck);

    // Bag tag showing mystery '?' in play or live weight in warmup
    const tagCanvas = document.createElement('canvas');
    tagCanvas.width = 240;
    tagCanvas.height = 130;
    const tagTex = new THREE.CanvasTexture(tagCanvas);
    tagTex.colorSpace = THREE.SRGBColorSpace;
    const bagTag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.23),
      new THREE.MeshBasicMaterial({ map: tagTex, transparent: true })
    );
    bagTag.position.set(0, -0.44, 0.28);
    loadGroup.add(bagTag);

    let currTargetAngle = 0;
    let currUserAngle = 0;
    let currDrop = 0;

    const cleanup = startLoop((delta, elapsed) => {
      const p = propsRef.current;
      const maxG = Math.max(1000, p.maxKg * 1000);

      if (dialDirtyRef.current) {
        dialDirtyRef.current = false;
        drawDialFaceCanvas(dialCanvas, p.maxKg, {
          guideGrams: p.userGrams !== null ? p.userGrams : p.targetGrams,
          userGrams: p.userGrams,
          showGuideSector: p.showGuide || p.isSolved,
        });
        dialTex.needsUpdate = true;

        const isMystery = p.userGrams !== null && !p.isSolved;
        drawBadgeCanvas(
          tagCanvas,
          isMystery ? '? g' : p.targetGrams >= 1000 ? `${(p.targetGrams / 1000).toFixed(p.targetGrams % 1000 === 0 ? 0 : 1)} kg` : `${p.targetGrams} g`,
          isMystery ? 'Read Dial' : undefined,
          p.isSolved
            ? { bg: '#ecfdf5', fg: '#065f46', subColor: '#059669', border: '#10b981' }
            : { bg: '#fffbeb', fg: '#78350f', subColor: '#b45309', border: '#d97706' }
        );
        tagTex.needsUpdate = true;
      }

      // Target needle angle (negative Z rotates clockwise in Three.js!)
      const targetRot = -(p.targetGrams / maxG) * Math.PI * 2;
      currTargetAngle = THREE.MathUtils.damp(currTargetAngle, targetRot, 10, delta);
      targetNeedlePivot.rotation.z = currTargetAngle;

      // Solved color feedback on tip
      needleTip.material = p.isSolved ? emeraldNeedleMat : crimsonMat;

      // Optional user blue needle
      const hasUserNeedle = p.userGrams !== null && p.userGrams !== undefined && !p.isSolved;
      userNeedlePivot.visible = hasUserNeedle;
      if (hasUserNeedle) {
        const uRot = -((p.userGrams ?? 0) / maxG) * Math.PI * 2;
        currUserAngle = THREE.MathUtils.damp(currUserAngle, uRot, 12, delta);
        userNeedlePivot.rotation.z = currUserAngle;
      }

      // Spring stretch & gentle sway on hanging load
      const loadRatio = THREE.MathUtils.clamp((p.userGrams ?? p.targetGrams) / maxG, 0, 1);
      const targetDrop = -loadRatio * 0.18;
      currDrop = THREE.MathUtils.damp(currDrop, targetDrop, 8, delta);
      loadGroup.position.y = 0.48 + currDrop;
      loadGroup.rotation.z = Math.sin(elapsed * 1.9) * 0.025;
      const bagVisScale = (p.userGrams ?? p.targetGrams) > 0 ? 0.82 + loadRatio * 0.25 : 0.45;
      bagBody.scale.setScalar(bagVisScale);
    });

    return cleanup;
  }, []);

  if (contextLost) {
    return (
      <div className={`w-full h-full flex items-center justify-center text-slate-600 text-base ${className}`}>
        3D dial scale paused — please refresh to restore WebGL.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-no-tap="true"
      className={`w-full h-full relative cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D hanging dial spring scale"
    />
  );
};
