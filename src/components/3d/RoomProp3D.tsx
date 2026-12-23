import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudioRig, disposeObject3D, drawBadgeCanvas } from './threeStudio';

export type RoomPropId =
  | 'almirah'
  | 'bed'
  | 'rice'
  | 'sofa'
  | 'bucket'
  | 'bottle'
  | 'fridge'
  | 'pencil'
  | 'bicycle'
  | 'spoon';

export interface RoomProp3DProps {
  propId: RoomPropId;
  className?: string;
}

function buildPropGroup(propId: RoomPropId): THREE.Group {
  const raw = new THREE.Group();

  const steelDark = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.55 });
  const steelLight = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.88 });
  const silverPolished = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.2, metalness: 0.78 });
  const woodWarm = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68, metalness: 0.04 });
  const woodLight = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65, metalness: 0.04 });
  const fabricBlue = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.85, metalness: 0.02 });
  const fabricSky = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.85, metalness: 0.02 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
  const burlapMat = new THREE.MeshStandardMaterial({ color: 0xf3d48c, roughness: 0.88, metalness: 0.02 });
  const purplePlastic = new THREE.MeshPhysicalMaterial({ color: 0x8b5cf6, roughness: 0.32, clearcoat: 0.45 });
  const waterSurfaceMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.14,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.84,
  });
  const glassBlue = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    transmission: 0.42,
    thickness: 0.35,
    transparent: true,
    opacity: 0.88,
  });
  const capBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
  const yellowPaint = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.05 });
  const pinkEraser = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.8 });
  const graphiteMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 });
  const crimsonPaint = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.45 });
  const tireBlack = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

  switch (propId) {
    case 'almirah': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.25, 0.78), steelDark);
      body.position.y = 1.22;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.82), graphiteMat);
      plinth.position.y = 0.06;
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.84), steelLight);
      cornice.position.y = 2.38;
      const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.67, 2.04, 0.05), steelLight);
      leftDoor.position.set(-0.35, 1.22, 0.4);
      const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.67, 2.04, 0.05), steelLight);
      rightDoor.position.set(0.35, 1.22, 0.4);
      const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12), chrome);
      h1.position.set(-0.08, 1.22, 0.45);
      const h2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12), chrome);
      h2.position.set(0.08, 1.22, 0.45);
      raw.add(body, plinth, cornice, leftDoor, rightDoor, h1, h2);
      break;
    }

    case 'bed': {
      [
        [-1.05, -0.68],
        [1.05, -0.68],
        [-1.05, 0.68],
        [1.05, 0.68],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.36, 12), woodWarm);
        leg.position.set(lx, 0.18, lz);
        raw.add(leg);
      });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.2, 1.5), woodWarm);
      frame.position.y = 0.44;
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 1.54), woodWarm);
      headboard.position.set(-1.08, 0.78, 0);
      const footboard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 1.54), woodWarm);
      footboard.position.set(1.08, 0.56, 0);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 1.38), pillowMat);
      mattress.position.y = 0.66;
      const quilt = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.26, 1.42), fabricSky);
      quilt.position.set(0.34, 0.67, 0);
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.54), creamMat);
      p1.position.set(-0.78, 0.84, -0.34);
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.54), creamMat);
      p2.position.set(-0.78, 0.84, 0.34);
      raw.add(frame, headboard, footboard, mattress, quilt, p1, p2);
      break;
    }

    case 'rice': {
      // Smooth continuous sculpted Lathe sack so nothing clips or Z-fights
      const profile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.46, 0.0),
        new THREE.Vector2(0.58, 0.14),
        new THREE.Vector2(0.62, 0.44),
        new THREE.Vector2(0.57, 0.78),
        new THREE.Vector2(0.42, 1.06),
        new THREE.Vector2(0.24, 1.24),
        new THREE.Vector2(0.36, 1.45),
        new THREE.Vector2(0.31, 1.48),
        new THREE.Vector2(0.18, 1.28),
        new THREE.Vector2(0.0, 1.28),
      ];
      const sackGeo = new THREE.LatheGeometry(profile, 36);
      const sack = new THREE.Mesh(sackGeo, burlapMat);
      sack.scale.set(1.04, 1.0, 0.86);

      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.042, 12, 28), crimsonPaint);
      rope.rotation.x = Math.PI / 2;
      rope.scale.set(1.04, 0.86, 1);
      rope.position.y = 1.23;

      // Curved front label patch sitting cleanly just outside the sack belly
      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 320;
      labelCanvas.height = 170;
      drawBadgeCanvas(labelCanvas, 'RICE', 'Grain Sack', {
        bg: '#fffbeb',
        fg: '#78350f',
        subColor: '#b45309',
        border: '#d97706',
      });
      const labelTex = new THREE.CanvasTexture(labelCanvas);
      labelTex.colorSpace = THREE.SRGBColorSpace;
      labelTex.anisotropy = 4;

      const patchGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.42, 24, 1, true, -0.58, 1.16);
      const patch = new THREE.Mesh(
        patchGeo,
        new THREE.MeshBasicMaterial({ map: labelTex, transparent: true })
      );
      patch.scale.set(1.04, 1.0, 0.86);
      patch.position.y = 0.56;

      raw.add(sack, rope, patch);
      break;
    }

    case 'sofa': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.36, 0.96), fabricBlue);
      base.position.y = 0.34;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.82, 0.24), fabricBlue);
      back.position.set(0, 0.78, -0.36);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.98), fabricBlue);
      armL.position.set(-1.02, 0.52, 0);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.98), fabricBlue);
      armR.position.set(1.02, 0.52, 0);
      [-0.56, 0, 0.56].forEach((cx) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.76), fabricSky);
        seat.position.set(cx, 0.58, 0.08);
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.16), fabricSky);
        cushion.position.set(cx, 0.86, -0.18);
        cushion.rotation.x = -0.1;
        raw.add(seat, cushion);
      });
      [
        [-0.95, -0.38],
        [0.95, -0.38],
        [-0.95, 0.38],
        [0.95, 0.38],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.18, 12), woodWarm);
        leg.position.set(lx, 0.09, lz);
        raw.add(leg);
      });
      raw.add(base, back, armL, armR);
      break;
    }

    case 'bucket': {
      // Closed thick-walled Lathe bucket so there are no thin DoubleSide gaps
      const profile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.46, 0.0),
        new THREE.Vector2(0.68, 1.12),
        new THREE.Vector2(0.73, 1.14),
        new THREE.Vector2(0.73, 1.18),
        new THREE.Vector2(0.64, 1.18),
        new THREE.Vector2(0.43, 0.06),
        new THREE.Vector2(0.0, 0.06),
      ];
      const tub = new THREE.Mesh(new THREE.LatheGeometry(profile, 36), purplePlastic);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.44, 0.85, 28), waterSurfaceMat);
      water.position.y = 0.5;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.028, 12, 32, Math.PI), chrome);
      handle.position.y = 1.15;
      handle.rotation.x = 0.48;
      raw.add(tub, water, handle);
      break;
    }

    case 'bottle': {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 1.25, 28), glassBlue);
      body.position.y = 0.64;
      const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.36, 0.28, 28), glassBlue);
      shoulder.position.y = 1.4;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 24), glassBlue);
      neck.position.y = 1.6;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 24), capBlue);
      cap.position.y = 1.72;

      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 1024;
      labelCanvas.height = 256;
      const ctx = labelCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(0, 0, labelCanvas.width, labelCanvas.height);

        // Clean top & bottom accent bands
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(0, 0, labelCanvas.width, 20);
        ctx.fillRect(0, labelCanvas.height - 20, labelCanvas.width, 20);

        // Crisp "SEZ" branding centered on front (u=0.25) and back (u=0.75)
        ctx.fillStyle = '#0c4a6e';
        ctx.font = '800 112px Inter, system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SEZ', labelCanvas.width * 0.25, labelCanvas.height * 0.52);
        ctx.fillText('SEZ', labelCanvas.width * 0.75, labelCanvas.height * 0.52);
      }
      const labelTex = new THREE.CanvasTexture(labelCanvas);
      labelTex.colorSpace = THREE.SRGBColorSpace;
      labelTex.anisotropy = 4;

      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.378, 0.382, 0.42, 32, 1, true),
        new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.38 })
      );
      label.position.y = 0.66;
      label.rotation.y = -Math.PI / 2;

      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.365, 0.1, 28), capBlue);
      baseRing.position.y = 0.05;
      raw.add(body, shoulder, neck, cap, label, baseRing);
      break;
    }

    case 'fridge': {
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.25, 1.05), steelDark);
      cabinet.position.y = 1.15;
      const freezerDoor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.68, 0.08), steelLight);
      freezerDoor.position.set(0, 1.88, 0.54);
      const mainDoor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.42, 0.08), steelLight);
      mainDoor.position.set(0, 0.78, 0.54);
      const handleTop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 12), chrome);
      handleTop.position.set(-0.42, 1.88, 0.62);
      const handleBot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 12), chrome);
      handleBot.position.set(-0.42, 1.05, 0.62);
      const feet = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.98), graphiteMat);
      feet.position.y = 0.03;
      raw.add(cabinet, freezerDoor, mainDoor, handleTop, handleBot, feet);
      break;
    }

    case 'pencil': {
      const pencilWrap = new THREE.Group();
      pencilWrap.rotation.z = -0.58;
      pencilWrap.rotation.x = 0.14;

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.75, 6), yellowPaint);
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 24), chrome);
      ferrule.position.y = 0.985;
      const crimp1 = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.01, 8, 24), graphiteMat);
      crimp1.rotation.x = Math.PI / 2;
      crimp1.position.y = 0.92;
      const crimp2 = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.01, 8, 24), graphiteMat);
      crimp2.rotation.x = Math.PI / 2;
      crimp2.position.y = 1.05;
      const eraserBody = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.16, 24), pinkEraser);
      eraserBody.position.y = 1.17;
      const eraserDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.112, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        pinkEraser
      );
      eraserDome.position.y = 1.25;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.34, 24), woodLight);
      cone.rotation.x = Math.PI;
      cone.position.y = -1.045;
      const lead = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 18), graphiteMat);
      lead.rotation.x = Math.PI;
      lead.position.y = -1.17;

      pencilWrap.add(shaft, ferrule, crimp1, crimp2, eraserBody, eraserDome, cone, lead);
      raw.add(pencilWrap);
      break;
    }

    case 'bicycle': {
      const wheelGeo = new THREE.TorusGeometry(0.46, 0.055, 12, 28);
      const rimGeo = new THREE.TorusGeometry(0.4, 0.02, 8, 24);
      const wBack = new THREE.Mesh(wheelGeo, tireBlack);
      wBack.position.set(-0.78, 0.52, 0);
      const wBackRim = new THREE.Mesh(rimGeo, chrome);
      wBackRim.position.copy(wBack.position);
      const wFront = new THREE.Mesh(wheelGeo, tireBlack);
      wFront.position.set(0.78, 0.52, 0);
      const wFrontRim = new THREE.Mesh(rimGeo, chrome);
      wFrontRim.position.copy(wFront.position);

      const addTube = (p1: THREE.Vector3, p2: THREE.Vector3, r: number, mat: THREE.Material) => {
        const dist = p1.distanceTo(p2);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dist, 10), mat);
        tube.position.copy(p1).add(p2).multiplyScalar(0.5);
        tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
        raw.add(tube);
      };

      const rearAxle = new THREE.Vector3(-0.78, 0.52, 0);
      const crank = new THREE.Vector3(-0.1, 0.5, 0);
      const seatCluster = new THREE.Vector3(-0.28, 1.12, 0);
      const headTop = new THREE.Vector3(0.52, 1.12, 0);
      const headBot = new THREE.Vector3(0.58, 0.94, 0);
      const frontAxle = new THREE.Vector3(0.78, 0.52, 0);

      addTube(rearAxle, crank, 0.032, crimsonPaint);
      addTube(rearAxle, seatCluster, 0.028, crimsonPaint);
      addTube(crank, seatCluster, 0.036, crimsonPaint);
      addTube(seatCluster, headTop, 0.036, crimsonPaint);
      addTube(crank, headBot, 0.038, crimsonPaint);
      addTube(headTop, frontAxle, 0.03, chrome);

      const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 10), chrome);
      seatPost.position.set(-0.31, 1.23, 0);
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.16), tireBlack);
      saddle.position.set(-0.34, 1.34, 0);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 10), chrome);
      stem.position.set(0.5, 1.24, 0);
      const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 10), chrome);
      handlebar.rotation.x = Math.PI / 2;
      handlebar.position.set(0.48, 1.36, 0);

      raw.add(wBack, wBackRim, wFront, wFrontRim, seatPost, saddle, stem, handlebar);
      break;
    }

    case 'spoon':
    default: {
      // Closed thick-walled LatheGeometry bowl + smooth curved handle (no inverted-normal artifacts)
      const spoonWrap = new THREE.Group();
      spoonWrap.rotation.x = -0.35;
      spoonWrap.rotation.z = 0.28;

      const bowlProfile = [
        new THREE.Vector2(0.0, -0.09),
        new THREE.Vector2(0.16, -0.07),
        new THREE.Vector2(0.28, 0.0),
        new THREE.Vector2(0.32, 0.09),
        new THREE.Vector2(0.295, 0.105),
        new THREE.Vector2(0.25, 0.02),
        new THREE.Vector2(0.14, -0.045),
        new THREE.Vector2(0.0, -0.058),
      ];
      const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 32), silverPolished);
      bowl.scale.set(0.92, 1.0, 1.38);
      bowl.rotation.x = Math.PI * 0.46;
      bowl.position.set(0, -0.66, 0.04);

      // Curved tapered handle extruded cleanly with rounded bevels
      const handleShape = new THREE.Shape();
      handleShape.moveTo(-0.042, 0);
      handleShape.quadraticCurveTo(-0.036, 0.55, -0.068, 1.05);
      handleShape.quadraticCurveTo(0, 1.2, 0.068, 1.05);
      handleShape.quadraticCurveTo(0.036, 0.55, 0.042, 0);
      handleShape.closePath();

      const handleGeo = new THREE.ExtrudeGeometry(handleShape, {
        depth: 0.032,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 4,
      });
      handleGeo.translate(0, 0, -0.016);
      const handle = new THREE.Mesh(handleGeo, silverPolished);
      handle.position.set(0, -0.22, -0.01);
      handle.rotation.x = -0.08;

      spoonWrap.add(bowl, handle);
      raw.add(spoonWrap);
      break;
    }
  }

  raw.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // Auto-normalize every prop to identical studio scale & center at [0, 1.0, 0]
  const normalized = new THREE.Group();
  const box = new THREE.Box3().setFromObject(raw);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scaleFactor = 2.15 / maxDim;
  raw.scale.setScalar(scaleFactor);

  const scaledBox = new THREE.Box3().setFromObject(raw);
  const center = new THREE.Vector3();
  scaledBox.getCenter(center);
  raw.position.set(-center.x, 1.0 - center.y, -center.z);
  normalized.add(raw);

  return normalized;
}

export const RoomProp3D: React.FC<RoomProp3DProps> = ({ propId, className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const propRef = useRef<RoomPropId>(propId);
  const activeMeshRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const turntableRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    propRef.current = propId;
    if (turntableRef.current && sceneRef.current) {
      if (activeMeshRef.current) {
        turntableRef.current.remove(activeMeshRef.current);
        disposeObject3D(activeMeshRef.current);
      }
      const nextGroup = buildPropGroup(propId);
      nextGroup.scale.setScalar(0.86);
      turntableRef.current.add(nextGroup);
      activeMeshRef.current = nextGroup;
    }
  }, [propId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rig = createStudioRig(container, {
      cameraPos: [0, 1.85, 4.95],
      target: [0, 1.0, 0],
      fov: 35,
      onContextLost: setContextLost,
    });
    if (!rig) return;

    const { scene, startLoop } = rig;
    sceneRef.current = scene;

    // Pure open turntable centered at [0, 1.0, 0] — no unwanted bottom disc or floor
    const turntable = new THREE.Group();
    scene.add(turntable);
    turntableRef.current = turntable;

    const initialGroup = buildPropGroup(propRef.current);
    turntable.add(initialGroup);
    activeMeshRef.current = initialGroup;

    let currentScale = 0.9;
    const cleanup = startLoop((delta, elapsed) => {
      turntable.rotation.y = elapsed * 0.3;
      if (activeMeshRef.current) {
        currentScale = THREE.MathUtils.damp(currentScale, 1, 9, delta);
        activeMeshRef.current.scale.setScalar(currentScale);
      }
    });

    return () => {
      activeMeshRef.current = null;
      turntableRef.current = null;
      sceneRef.current = null;
      cleanup();
    };
  }, []);

  if (contextLost) {
    return (
      <div className={`w-full h-full flex items-center justify-center text-slate-600 text-base ${className}`}>
        3D viewer paused — refresh to restore WebGL.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-no-tap="true"
      className={`w-full h-full relative cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D household object viewer"
    />
  );
};
