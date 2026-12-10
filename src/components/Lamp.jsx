import React, { useEffect, useRef, useState, useCallback } from 'react';
import './Lamp.css';

// Fixed mechanical dimensions matching base pose B=(124,280), E=(88,184), N=(135,99)
const BASE_X = 124;
const BASE_Y = 280;
const L1 = Math.hypot(88 - BASE_X, 184 - BASE_Y); // ~102.53
const L2 = Math.hypot(135 - 88, 99 - 184); // ~97.13
const BASE_CORD_LEN = 70;

// Neck-to-cord anchor offset in local neck frame when headAngle = 18deg
const SHADE_OFFSET_X = 39;
const SHADE_OFFSET_Y = 27;
const BASE_HEAD_ANGLE = 18;
const RAD = Math.PI / 180;
const CORD_LOCAL_X = SHADE_OFFSET_X - 8 * Math.sin(BASE_HEAD_ANGLE * RAD);
const CORD_LOCAL_Y = SHADE_OFFSET_Y + 8 * Math.cos(BASE_HEAD_ANGLE * RAD);

// Initial dust mote seeds inside the volumetric light cone
const MOTE_COUNT = 18;
const createInitialMotes = () =>
  Array.from({ length: MOTE_COUNT }, (_, i) => ({
    u: (i / MOTE_COUNT + Math.random() * 0.1) % 1, // progress along beam (0..1)
    v: (Math.random() - 0.5) * 0.85, // lateral spread (-0.5..0.5)
    speedU: 0.035 + Math.random() * 0.045,
    driftFreq: 0.6 + Math.random() * 0.9,
    driftPhase: Math.random() * Math.PI * 2,
    size: 0.9 + Math.random() * 1.6,
    baseAlpha: 0.35 + Math.random() * 0.55,
  }));

// Synthesize a subtle realistic mechanical pull-chain click via Web Audio API
const playPullChainClick = (turningOn) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!playPullChainClick.ctx) {
      playPullChainClick.ctx = new AudioCtx();
    }
    const ctx = playPullChainClick.ctx;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // Crisp transient click (metallic switch detent)
    const bufferSize = Math.floor(ctx.sampleRate * 0.024);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = turningOn ? 2600 : 1950;
    filter.Q.value = 1.8;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.14, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // Tiny resonant brass body snap
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(turningOn ? 1150 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(turningOn ? 420 : 290, now + 0.022);

    oscGain.gain.setValueAtTime(0.08, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.025);
  } catch {
    // Ignore audio restrictions silently
  }
};

// Solve 2-bone Inverse Kinematics for elbow E given neck target N
const solveTwoBoneIK = (targetX, targetY) => {
  const dx = targetX - BASE_X;
  const dy = targetY - BASE_Y;
  const rawDist = Math.hypot(dx, dy) || 1;
  const minDist = Math.abs(L1 - L2) + 4;
  const maxDist = L1 + L2 - 3;
  const d = Math.max(minDist, Math.min(maxDist, rawDist));

  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const nx = BASE_X + ux * d;
  const ny = BASE_Y + uy * d;

  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));

  // Left-side bend perpendicular (-uy? Wait: for up (0,-1), (uy, -ux) = (-1, 0) = left)
  const ex = BASE_X + a * ux + h * uy;
  const ey = BASE_Y + a * uy - h * ux;

  return { nx, ny, ex, ey };
};

const Lamp = ({ isOn, toggleLamp }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Refs for direct 60fps SVG manipulation
  const containerRef = useRef(null);
  const lowerArmBodyRef = useRef(null);
  const lowerArmHiRef = useRef(null);
  const lowerArmGrooveRef = useRef(null);
  const upperArmBodyRef = useRef(null);
  const upperArmHiRef = useRef(null);
  const elbowGroupRef = useRef(null);
  const headPivotRef = useRef(null);

  const innerLitRef = useRef(null);
  const bulbLitRef = useRef(null);
  const bulbCoreRef = useRef(null);
  const bulbHaloRef = useRef(null);
  const bulbEmberRef = useRef(null);

  const beamGroupRef = useRef(null);
  const beamRay1Ref = useRef(null);
  const beamRay2Ref = useRef(null);
  const floorBounceRef = useRef(null);
  const floorShadowRef = useRef(null);

  const cordShadowRef = useRef(null);
  const cordCoreRef = useRef(null);
  const cordTopBeadRef = useRef(null);
  const knobGroupRef = useRef(null);
  const knobHaloRef = useRef(null);
  const hitboxRef = useRef(null);

  const moteRefs = useRef([]);
  const motesDataRef = useRef(createInitialMotes());

  // Keep latest isOn / toggleLamp accessible inside RAF & pointer handlers
  const isOnRef = useRef(isOn);
  const toggleLampRef = useRef(toggleLamp);
  toggleLampRef.current = toggleLamp;

  const pointerRef = useRef({
    normX: 0,
    normY: 0,
    active: false,
    dragging: false,
    startX: 0,
    startY: 0,
    dragPull: 0,
    dragSway: 0,
    toggledInDrag: false,
  });

  // Physics simulation state
  const physRef = useRef({
    neckX: isOn ? 133 : 138,
    neckY: isOn ? 95 : 106,
    neckVx: 0,
    neckVy: 0,
    headAngle: isOn ? 15 : 23,
    headAngleVel: 0,
    pullExtra: 0,
    pullVel: 0,
    cordAngle: 0,
    cordAngleVel: 0,
    bulbIntensity: isOn ? 1 : 0,
    emberHeat: 0,
    ignitionElapsed: isOn ? 10 : 0,
    justTurnedOn: false,
    time: 0,
  });

  // React to external or internal isOn transitions with physical impulses
  useEffect(() => {
    if (isOnRef.current === isOn) return;
    isOnRef.current = isOn;

    const p = physRef.current;
    if (isOn) {
      // Waking up: lamp glides left so cord lags right (-cordAngleVel), head springs upward
      p.justTurnedOn = true;
      p.ignitionElapsed = 0;
      p.emberHeat = 0;
      p.cordAngleVel -= 2.6;
      p.headAngleVel -= 26;
      p.neckVy -= 28;
    } else {
      // Sleeping: lamp glides right so cord lags left (+cordAngleVel), bulb cools with amber ember
      p.justTurnedOn = false;
      p.emberHeat = 1;
      p.cordAngleVel += 2.6;
      p.headAngleVel += 18;
      p.neckVy += 22;
    }
  }, [isOn]);

  // Global mouse tracking for subtle lifelike spotlight aiming
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!containerRef.current || pointerRef.current.dragging) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.42;

      const nx = Math.max(-1, Math.min(1, (e.clientX - centerX) / (window.innerWidth * 0.55)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - centerY) / (window.innerHeight * 0.55)));

      pointerRef.current.normX = nx;
      pointerRef.current.normY = ny;
      pointerRef.current.active = true;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Trigger a mechanical toggle + pull spring impulse
  const triggerSwitchClick = useCallback((withPullKick = true) => {
    const nextOn = !isOnRef.current;
    playPullChainClick(nextOn);
    const p = physRef.current;
    if (withPullKick) {
      p.pullVel += 320;
      p.headAngleVel += 42;
      p.neckVy += 48;
      p.cordAngleVel += (Math.random() > 0.5 ? 1 : -1) * 1.2;
    }
    toggleLampRef.current();
  }, []);

  // Drag-to-pull pointer handlers
  const handlePointerDown = (e) => {
    e.stopPropagation();
    const ptr = pointerRef.current;
    ptr.dragging = true;
    ptr.startX = e.clientX;
    ptr.startY = e.clientY;
    ptr.dragPull = 0;
    ptr.dragSway = 0;
    ptr.toggledInDrag = false;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event
    }
  };

  const handlePointerMove = (e) => {
    const ptr = pointerRef.current;
    if (!ptr.dragging) return;

    const dx = e.clientX - ptr.startX;
    const dy = e.clientY - ptr.startY;

    // Elastic pull downward (feels weighted like a real switch chain)
    const rawPull = Math.max(-4, dy);
    ptr.dragPull = rawPull > 0 ? Math.min(34, rawPull * 0.72) : rawPull * 0.35;
    ptr.dragSway = Math.max(-0.38, Math.min(0.38, -dx * 0.008));

    // Snap-click automatically once pulled past 20px!
    if (!ptr.toggledInDrag && dy >= 20) {
      ptr.toggledInDrag = true;
      triggerSwitchClick(false);
      // Slight snap-up feel right at detent release
      physRef.current.pullVel -= 130;
    }
  };

  const handlePointerUp = (e) => {
    const ptr = pointerRef.current;
    if (!ptr.dragging) return;
    ptr.dragging = false;
    setIsDragging(false);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    const dx = e.clientX - ptr.startX;
    const dy = e.clientY - ptr.startY;
    const dist = Math.hypot(dx, dy);

    // If user clicked/tapped without dragging past detent, trigger toggle
    if (!ptr.toggledInDrag && dist < 12) {
      triggerSwitchClick(true);
    } else {
      // Release tension -> spring rebound & pendulum swing
      physRef.current.cordAngleVel += ptr.dragSway * 3.5;
    }

    ptr.dragPull = 0;
    ptr.dragSway = 0;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerSwitchClick(true);
    }
  };

  const handleCordMouseEnter = (e) => {
    setIsHovered(true);
    if (!pointerRef.current.dragging && hitboxRef.current) {
      const rect = hitboxRef.current.getBoundingClientRect();
      const enterFromLeft = e.clientX < rect.left + rect.width * 0.5;
      physRef.current.cordAngleVel += enterFromLeft ? -1.4 : 1.4;
    }
  };

  // Main 60fps Physics + Rendering Loop
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = null;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;

      const p = physRef.current;
      const ptr = pointerRef.current;
      const on = isOnRef.current;
      p.time += dt;

      // 1. Determine target pose (rest/sleep vs awake + cursor tracking + drag tension)
      let targetNeckX = on ? 133 : 138;
      let targetNeckY = on ? 95 : 106;
      let targetHeadAngle = on ? 15.5 : 23;

      if (!prefersReducedMotion) {
        if (on && ptr.active && !ptr.dragging) {
          // Subtle lifelike cursor curiosity when ON
          targetNeckX += ptr.normX * 3.5;
          targetNeckY += ptr.normY * 3.2;
          targetHeadAngle += ptr.normY * 4.8 - ptr.normX * 3.2;
        } else {
          // Gentle organic breathing micro-motion
          targetNeckY += Math.sin(p.time * 1.35) * 0.7;
          targetHeadAngle += Math.cos(p.time * 1.1) * 0.45;
        }
      }

      if (ptr.dragging) {
        targetNeckY += ptr.dragPull * 0.24;
        targetNeckX += ptr.dragPull * 0.08;
        targetHeadAngle += ptr.dragPull * 0.2;
      }

      // 2. Spring-damper integration for Neck, Head, Cord Stretch, and Pendulum
      if (prefersReducedMotion) {
        p.neckX = targetNeckX;
        p.neckY = targetNeckY;
        p.headAngle = targetHeadAngle;
        p.pullExtra = ptr.dragging ? ptr.dragPull : 0;
        p.cordAngle = ptr.dragging ? ptr.dragSway : 0;
        p.bulbIntensity = on ? 1 : 0;
        p.emberHeat = 0;
      } else {
        // Neck 2D spring
        const neckK = 140;
        const neckD = 14;
        p.neckVx += ((targetNeckX - p.neckX) * neckK - p.neckVx * neckD) * dt;
        p.neckVy += ((targetNeckY - p.neckY) * neckK - p.neckVy * neckD) * dt;
        p.neckX += p.neckVx * dt;
        p.neckY += p.neckVy * dt;

        // Head pitch spring
        const headK = 160;
        const headD = 13;
        p.headAngleVel +=
          ((targetHeadAngle - p.headAngle) * headK - p.headAngleVel * headD) * dt;
        p.headAngle += p.headAngleVel * dt;

        // Pull cord spring extension
        if (ptr.dragging) {
          p.pullExtra += (ptr.dragPull - p.pullExtra) * Math.min(1, dt * 22);
          p.pullVel = 0;
        } else {
          const pullK = 260;
          const pullD = 14;
          p.pullVel += (-p.pullExtra * pullK - p.pullVel * pullD) * dt;
          p.pullExtra += p.pullVel * dt;
        }

        // Pendulum gravity physics for hanging cord
        if (ptr.dragging) {
          p.cordAngle += (ptr.dragSway - p.cordAngle) * Math.min(1, dt * 18);
          p.cordAngleVel = 0;
        } else {
          const gOverL = 32; // natural pendulum frequency
          const airDamping = 2.1;
          const microBreeze = Math.sin(p.time * 0.9) * 0.015;
          p.cordAngleVel +=
            (-gOverL * Math.sin(p.cordAngle) -
              p.cordAngleVel * airDamping +
              microBreeze -
              p.neckVx * 0.04) *
            dt;
          p.cordAngle += p.cordAngleVel * dt;
        }

        // 3. Real-world bulb filament ignition flicker & warm cooling
        if (on) {
          p.ignitionElapsed += dt;
          const t = p.ignitionElapsed;
          let targetGlow = 1;

          if (p.justTurnedOn && t < 0.55) {
            // Authentic tungsten warm-up surge + tiny micro-flicker
            if (t < 0.07) {
              targetGlow = (t / 0.07) * 0.95;
            } else if (t < 0.14) {
              targetGlow = 0.58;
            } else if (t < 0.24) {
              targetGlow = 1.12;
            } else {
              targetGlow = 1 + Math.sin((t - 0.24) * 18) * 0.04;
            }
          } else {
            p.justTurnedOn = false;
            // Ultra-subtle real AC/filament living shimmer
            targetGlow =
              0.98 +
              Math.sin(p.time * 3.1) * 0.02 +
              Math.sin(p.time * 7.7) * 0.01;
          }

          p.bulbIntensity += (targetGlow - p.bulbIntensity) * Math.min(1, dt * 18);
          p.emberHeat = Math.max(0, p.emberHeat - dt * 4);
        } else {
          p.bulbIntensity += (0 - p.bulbIntensity) * Math.min(1, dt * 13);
          if (p.emberHeat > 0) {
            p.emberHeat = Math.max(0, p.emberHeat - dt * 1.45);
          }
        }
      }

      // 4. Solve exact 2-bone Inverse Kinematics for articulated arms
      const { nx, ny, ex, ey } = solveTwoBoneIK(p.neckX, p.neckY);

      // Compute perpendicular normal for lower arm thickness
      const ldx = ex - BASE_X;
      const ldy = ey - BASE_Y;
      const lLen = Math.hypot(ldx, ldy) || 1;
      const px = (-ldy / lLen) * 4.8; // points right-up perpendicular to lower arm
      const py = (ldx / lLen) * 4.8;

      if (lowerArmBodyRef.current) {
        lowerArmBodyRef.current.setAttribute(
          'd',
          `M ${(BASE_X - px).toFixed(2)} ${(BASE_Y - py).toFixed(2)} ` +
            `L ${(ex - px * 0.9).toFixed(2)} ${(ey - py * 0.9).toFixed(2)} ` +
            `L ${(ex + px * 0.9).toFixed(2)} ${(ey + py * 0.9).toFixed(2)} ` +
            `L ${(BASE_X + px).toFixed(2)} ${(BASE_Y + py).toFixed(2)} Z`
        );
      }
      if (lowerArmHiRef.current) {
        lowerArmHiRef.current.setAttribute('x1', (BASE_X + px * 0.72).toFixed(2));
        lowerArmHiRef.current.setAttribute('y1', (BASE_Y + py * 0.72).toFixed(2));
        lowerArmHiRef.current.setAttribute('x2', (ex + px * 0.68).toFixed(2));
        lowerArmHiRef.current.setAttribute('y2', (ey + py * 0.68).toFixed(2));
      }
      if (lowerArmGrooveRef.current) {
        lowerArmGrooveRef.current.setAttribute('x1', BASE_X.toFixed(2));
        lowerArmGrooveRef.current.setAttribute('y1', BASE_Y.toFixed(2));
        lowerArmGrooveRef.current.setAttribute('x2', ex.toFixed(2));
        lowerArmGrooveRef.current.setAttribute('y2', ey.toFixed(2));
      }

      if (upperArmBodyRef.current) {
        upperArmBodyRef.current.setAttribute('x1', ex.toFixed(2));
        upperArmBodyRef.current.setAttribute('y1', ey.toFixed(2));
        upperArmBodyRef.current.setAttribute('x2', nx.toFixed(2));
        upperArmBodyRef.current.setAttribute('y2', ny.toFixed(2));
      }
      if (upperArmHiRef.current) {
        upperArmHiRef.current.setAttribute('x1', (ex - 1.2).toFixed(2));
        upperArmHiRef.current.setAttribute('y1', (ey - 1.4).toFixed(2));
        upperArmHiRef.current.setAttribute('x2', (nx - 1.2).toFixed(2));
        upperArmHiRef.current.setAttribute('y2', (ny - 1.4).toFixed(2));
      }
      if (elbowGroupRef.current) {
        elbowGroupRef.current.setAttribute(
          'transform',
          `translate(${ex.toFixed(2)}, ${ey.toFixed(2)})`
        );
      }

      const deltaDeg = p.headAngle - BASE_HEAD_ANGLE;
      if (headPivotRef.current) {
        headPivotRef.current.setAttribute(
          'transform',
          `translate(${nx.toFixed(2)}, ${ny.toFixed(2)}) rotate(${deltaDeg.toFixed(2)})`
        );
      }

      // 5. Compute world position of the cord socket and animate curved pendulum cord
      const deltaRad = deltaDeg * RAD;
      const anchorX =
        nx + CORD_LOCAL_X * Math.cos(deltaRad) - CORD_LOCAL_Y * Math.sin(deltaRad);
      const anchorY =
        ny + CORD_LOCAL_X * Math.sin(deltaRad) + CORD_LOCAL_Y * Math.cos(deltaRad);

      const cordLen = Math.max(46, BASE_CORD_LEN + p.pullExtra);
      const sinA = Math.sin(p.cordAngle);
      const cosA = Math.cos(p.cordAngle);
      const knobX = anchorX - cordLen * sinA;
      const knobY = anchorY + cordLen * cosA;

      // Quadratic control point slightly lags in angular velocity for natural cord flexibility
      const flexLag = p.cordAngleVel * 2.4;
      const ctrlX = anchorX - cordLen * 0.5 * sinA + flexLag;
      const ctrlY = anchorY + cordLen * 0.5 * cosA;

      const cordD = `M ${anchorX.toFixed(2)} ${anchorY.toFixed(2)} Q ${ctrlX.toFixed(
        2
      )} ${ctrlY.toFixed(2)} ${knobX.toFixed(2)} ${knobY.toFixed(2)}`;

      if (cordShadowRef.current) cordShadowRef.current.setAttribute('d', cordD);
      if (cordCoreRef.current) {
        cordCoreRef.current.setAttribute(
          'd',
          `M ${(anchorX - 0.6).toFixed(2)} ${anchorY.toFixed(2)} Q ${(
            ctrlX - 0.6
          ).toFixed(2)} ${ctrlY.toFixed(2)} ${(knobX - 0.6).toFixed(2)} ${knobY.toFixed(2)}`
        );
      }
      if (cordTopBeadRef.current) {
        cordTopBeadRef.current.setAttribute('cx', anchorX.toFixed(2));
        cordTopBeadRef.current.setAttribute('cy', (anchorY + 2).toFixed(2));
      }
      if (knobGroupRef.current) {
        const knobDeg = (p.cordAngle * 180) / Math.PI;
        knobGroupRef.current.setAttribute(
          'transform',
          `translate(${knobX.toFixed(2)}, ${knobY.toFixed(2)}) rotate(${knobDeg.toFixed(
            2
          )})`
        );
      }
      if (knobHaloRef.current) {
        knobHaloRef.current.setAttribute('cx', knobX.toFixed(2));
        knobHaloRef.current.setAttribute('cy', (knobY + 7).toFixed(2));
      }
      if (hitboxRef.current) {
        // Keep accessible hitbox centered on the live knob & cord
        const pctX = ((knobX / 360) * 100).toFixed(2);
        const pctY = (((anchorY + cordLen * 0.56) / 330) * 100).toFixed(2);
        hitboxRef.current.style.left = `calc(${pctX}% - 28px)`;
        hitboxRef.current.style.top = `calc(${pctY}% - 54px)`;
      }

      // 6. Render Bulb, Inner Bowl, Volumetric Beam, Shadow & Floating Dust Motes
      const glow = Math.max(0, Math.min(1.18, p.bulbIntensity));
      const clampedGlow = Math.min(1, glow);

      if (innerLitRef.current) {
        innerLitRef.current.style.opacity = clampedGlow.toFixed(3);
      }
      if (bulbLitRef.current) {
        bulbLitRef.current.style.opacity = clampedGlow.toFixed(3);
        const scale = 0.45 + glow * 0.55;
        bulbLitRef.current.setAttribute(
          'transform',
          `translate(0, -1) scale(${scale.toFixed(3)}) translate(0, 1)`
        );
      }
      if (bulbHaloRef.current) {
        const haloScale = 0.75 + glow * 0.32;
        bulbHaloRef.current.setAttribute(
          'transform',
          `translate(0, -1) scale(${haloScale.toFixed(3)}) translate(0, 1)`
        );
      }
      if (bulbCoreRef.current) {
        bulbCoreRef.current.style.opacity = Math.min(1, glow * 1.08).toFixed(3);
      }
      if (bulbEmberRef.current) {
        const emberOp = Math.sin(p.emberHeat * Math.PI) * 0.95;
        bulbEmberRef.current.style.opacity = Math.max(0, emberOp).toFixed(3);
      }

      // Align volumetric beam to follow lamp head tilt & position, scaling out of the shade mouth
      if (beamGroupRef.current) {
        const beamScale = 0.25 + clampedGlow * 0.75;
        beamGroupRef.current.style.opacity = (clampedGlow * 0.96).toFixed(3);
        beamGroupRef.current.setAttribute(
          'transform',
          `translate(${(nx - 135).toFixed(2)}, ${(ny - 99).toFixed(2)}) ` +
            `rotate(${(deltaDeg * 0.85).toFixed(2)} 172 134) ` +
            `translate(172 134) scale(${beamScale.toFixed(3)}) translate(-172 -134)`
        );
      }

      // Subtle living light ray shimmer inside the beam
      if (beamRay1Ref.current) {
        beamRay1Ref.current.style.opacity = (
          clampedGlow *
          (0.38 + Math.sin(p.time * 1.9) * 0.1)
        ).toFixed(3);
      }
      if (beamRay2Ref.current) {
        beamRay2Ref.current.style.opacity = (
          clampedGlow *
          (0.28 + Math.cos(p.time * 1.45 + 1) * 0.09)
        ).toFixed(3);
      }

      if (floorBounceRef.current) {
        const floorShiftX = deltaDeg * -2.8;
        const floorScale = 0.78 + clampedGlow * 0.24;
        floorBounceRef.current.style.opacity = (clampedGlow * 0.92).toFixed(3);
        floorBounceRef.current.setAttribute(
          'transform',
          `translate(${(220 + floorShiftX).toFixed(2)}, 298) scale(${floorScale.toFixed(
            3
          )}) translate(-220, -298)`
        );
      }
      if (floorShadowRef.current) {
        floorShadowRef.current.setAttribute(
          'transform',
          `translate(${(-clampedGlow * 6).toFixed(2)}, 0)`
        );
      }

      // Animate floating dust motes inside the volumetric cone
      if (!prefersReducedMotion) {
        const motes = motesDataRef.current;
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          m.u = (m.u + dt * m.speedU) % 1;

          // Cone geometry from mouth (124..220, y~135) expanding down-right to (245..410, y~270..335)
          const t = m.u;
          const centerX = 172 + t * 145;
          const centerY = 142 + t * 155;
          const halfWidth = 44 + t * 72;

          const swirl =
            Math.sin(p.time * m.driftFreq + m.driftPhase) * (8 + t * 10);
          const swirlY =
            Math.cos(p.time * m.driftFreq * 0.8 + m.driftPhase) * 6;

          const mx = centerX + m.v * halfWidth + swirl;
          const my = centerY - m.v * 18 + swirlY;

          // Fade smoothly in near bulb & fade out toward beam tip
          const edgeFade = Math.sin(Math.min(1, t) * Math.PI);
          const twinkle =
            0.65 + 0.35 * Math.sin(p.time * 2.4 + m.driftPhase);
          const alpha = clampedGlow * m.baseAlpha * edgeFade * twinkle;

          const el = moteRefs.current[i];
          if (el) {
            el.setAttribute('cx', mx.toFixed(1));
            el.setAttribute('cy', my.toFixed(1));
            el.setAttribute('r', m.size.toFixed(2));
            el.style.opacity = alpha.toFixed(3);
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`lamp-container ${isOn ? 'is-on' : 'is-off'} ${
        isHovered ? 'is-cord-hovered' : ''
      } ${isDragging ? 'is-dragging' : ''}`}
    >
      {/* Ambient studio backdrop behind the lamp */}
      <div className="lamp-ambient-halo" aria-hidden="true" />

      <div className="lamp">
        <svg
          className="lamp-svg"
          viewBox="0 0 360 330"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={isOn ? 'Desk lamp is turned on' : 'Desk lamp is turned off'}
        >
          <defs>
            {/* Floor shadow & bounce light */}
            <radialGradient id="floorShadowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(0, 0, 0, 0.85)" />
              <stop offset="55%" stopColor="rgba(0, 0, 0, 0.45)" />
              <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
            </radialGradient>

            <radialGradient id="floorBounceGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.42)" />
              <stop offset="50%" stopColor="rgba(253, 224, 71, 0.16)" />
              <stop offset="100%" stopColor="rgba(253, 224, 71, 0)" />
            </radialGradient>

            {/* Dark metallic base & arms */}
            <linearGradient id="baseSideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#090b0d" />
              <stop offset="32%" stopColor="#262c33" />
              <stop offset="68%" stopColor="#14181c" />
              <stop offset="100%" stopColor="#080a0c" />
            </linearGradient>

            <linearGradient id="baseTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2c333a" />
              <stop offset="45%" stopColor="#161a1e" />
              <stop offset="100%" stopColor="#0b0d10" />
            </linearGradient>

            <linearGradient id="baseRimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="45%" stopColor="rgba(255,255,255,0.34)" />
              <stop offset="100%" stopColor="rgba(245,184,65,0.25)" />
            </linearGradient>

            <linearGradient id="armDarkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0c0e11" />
              <stop offset="50%" stopColor="#1f252b" />
              <stop offset="85%" stopColor="#384048" />
              <stop offset="100%" stopColor="#121519" />
            </linearGradient>

            <linearGradient id="upperArmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2a3038" />
              <stop offset="50%" stopColor="#14181c" />
              <stop offset="100%" stopColor="#0a0c0e" />
            </linearGradient>

            {/* Warm Gold Joints & Trim */}
            <radialGradient id="goldJointGrad" cx="35%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="32%" stopColor="#f59e0b" />
              <stop offset="72%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </radialGradient>

            <linearGradient id="goldRimGrad" x1="0%" y1="0%" x2="100%" y2="20%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="25%" stopColor="#fde047" />
              <stop offset="65%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>

            {/* Glossy Black Dome Outer Shell */}
            <radialGradient id="domeShellGrad" cx="35%" cy="28%" r="75%">
              <stop offset="0%" stopColor="#464f59" />
              <stop offset="26%" stopColor="#22272d" />
              <stop offset="62%" stopColor="#101317" />
              <stop offset="100%" stopColor="#060709" />
            </radialGradient>

            {/* Inner Bowl Reflector (Off & On) */}
            <radialGradient id="innerBowlOffGrad" cx="50%" cy="22%" r="72%">
              <stop offset="0%" stopColor="#353c45" />
              <stop offset="55%" stopColor="#1f242b" />
              <stop offset="100%" stopColor="#101317" />
            </radialGradient>

            <radialGradient id="innerBowlOnGrad" cx="50%" cy="18%" r="72%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#f8fafc" />
              <stop offset="72%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </radialGradient>

            {/* Bulb States */}
            <radialGradient id="bulbOffGrad" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="45%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>

            <radialGradient id="bulbEmberGrad" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="rgba(194, 65, 12, 0)" />
            </radialGradient>

            <radialGradient id="bulbLitCoreGrad" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#fefce8" />
              <stop offset="85%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>

            <radialGradient id="bulbHaloGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.96)" />
              <stop offset="28%" stopColor="rgba(254, 249, 195, 0.78)" />
              <stop offset="60%" stopColor="rgba(253, 224, 71, 0.3)" />
              <stop offset="100%" stopColor="rgba(253, 224, 71, 0)" />
            </radialGradient>

            {/* Volumetric Diagonal Light Beam */}
            <linearGradient id="beamOuterGrad" x1="12%" y1="8%" x2="88%" y2="85%">
              <stop offset="0%" stopColor="rgba(255, 244, 168, 0.68)" />
              <stop offset="32%" stopColor="rgba(251, 191, 36, 0.3)" />
              <stop offset="68%" stopColor="rgba(245, 158, 11, 0.1)" />
              <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
            </linearGradient>

            <linearGradient id="beamCoreGrad" x1="10%" y1="5%" x2="85%" y2="85%">
              <stop offset="0%" stopColor="rgba(255, 255, 245, 0.78)" />
              <stop offset="42%" stopColor="rgba(253, 224, 71, 0.28)" />
              <stop offset="100%" stopColor="rgba(253, 224, 71, 0)" />
            </linearGradient>

            <linearGradient id="beamRayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 255, 255, 0.65)" />
              <stop offset="55%" stopColor="rgba(253, 224, 71, 0.22)" />
              <stop offset="100%" stopColor="rgba(253, 224, 71, 0)" />
            </linearGradient>

            <filter id="beamBlurOuter" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="14" />
            </filter>

            <filter id="beamBlurInner" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="7" />
            </filter>

            <filter id="bulbGlowFilter" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Gold Pull Knob Gradient */}
            <linearGradient id="knobGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="35%" stopColor="#f59e0b" />
              <stop offset="75%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>

            {/* Clip path for floating dust motes inside the beam */}
            <clipPath id="beamDustClip">
              <path d="M 122 124 L 222 152 L 405 278 L 235 338 Z" />
            </clipPath>
          </defs>

          {/* Cast Shadow & Floor Light Bounce */}
          <ellipse
            ref={floorShadowRef}
            className="lamp-floor-shadow"
            cx="134"
            cy="296"
            rx="72"
            ry="13"
            fill="url(#floorShadowGrad)"
          />
          <ellipse
            ref={floorBounceRef}
            className="lamp-floor-bounce"
            cx="220"
            cy="298"
            rx="125"
            ry="23"
            fill="url(#floorBounceGrad)"
          />

          {/* Volumetric Diagonal Light Beam Cone + Shimmering Light Rays + Floating Dust Motes */}
          <g ref={beamGroupRef} className="lamp-beam-group">
            <path
              d="M 118 122 L 222 152 L 405 278 L 240 338 Z"
              fill="url(#beamOuterGrad)"
              filter="url(#beamBlurOuter)"
            />
            <path
              d="M 148 126 L 200 144 L 352 274 L 238 308 Z"
              fill="url(#beamCoreGrad)"
              filter="url(#beamBlurInner)"
            />
            <path
              ref={beamRay1Ref}
              d="M 155 130 L 182 138 L 325 278 L 265 296 Z"
              fill="url(#beamRayGrad)"
              filter="url(#beamBlurInner)"
            />
            <path
              ref={beamRay2Ref}
              d="M 176 135 L 204 146 L 378 268 L 330 282 Z"
              fill="url(#beamRayGrad)"
              filter="url(#beamBlurInner)"
            />
            {/* Floating dust motes suspended in the real-time beam */}
            <g clipPath="url(#beamDustClip)">
              {motesDataRef.current.map((_, idx) => (
                <circle
                  key={idx}
                  ref={(el) => {
                    moteRefs.current[idx] = el;
                  }}
                  cx="200"
                  cy="200"
                  r="1.5"
                  fill={idx % 2 === 0 ? '#fde047' : '#fbbf24'}
                  style={{ opacity: 0 }}
                />
              ))}
            </g>
          </g>

          {/* Lamp Circular Base */}
          <g className="lamp-base-group">
            <path
              d="M 79 283 L 79 290 A 55 11 0 0 0 189 290 L 189 283 Z"
              fill="url(#baseSideGrad)"
            />
            <ellipse cx="134" cy="283" rx="55" ry="11" fill="url(#baseTopGrad)" />
            <ellipse
              cx="134"
              cy="282.6"
              rx="51.5"
              ry="9.2"
              fill="none"
              stroke="url(#baseRimGrad)"
              strokeWidth="1.2"
            />
            <ellipse
              cx="134"
              cy="283.5"
              rx="34"
              ry="5.5"
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="0.9"
            />
            {/* Base Mounting Saddle */}
            <rect x="117" y="274" width="14" height="10" rx="3.5" fill="#171b20" />
          </g>

          {/* Lower Articulated Arm (IK-driven) */}
          <g className="lamp-lower-arm">
            <path
              ref={lowerArmBodyRef}
              d="M 119 281 L 83 186 L 93 183 L 129 278 Z"
              fill="url(#armDarkGrad)"
            />
            <line
              ref={lowerArmHiRef}
              x1="127.5"
              y1="278"
              x2="92"
              y2="184"
              stroke="rgba(255, 255, 255, 0.34)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <line
              ref={lowerArmGrooveRef}
              x1="123"
              y1="279"
              x2="87.5"
              y2="185"
              stroke="rgba(0, 0, 0, 0.65)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>

          {/* Base Gold Pivot Joint */}
          <g className="lamp-joint-base">
            <circle cx="124" cy="280" r="9.5" fill="#0d1013" />
            <circle cx="124" cy="280" r="7.8" fill="url(#goldJointGrad)" />
            <circle
              cx="124"
              cy="280"
              r="2.7"
              fill="#191d22"
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="0.6"
            />
          </g>

          {/* Upper Articulated Arm (IK-driven) */}
          <g className="lamp-upper-arm">
            <line
              ref={upperArmBodyRef}
              x1="88"
              y1="184"
              x2="135"
              y2="99"
              stroke="url(#upperArmGrad)"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              ref={upperArmHiRef}
              x1="87"
              y1="182.5"
              x2="134"
              y2="97.5"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>

          {/* Elbow Gold Pivot Joint (IK-driven) */}
          <g ref={elbowGroupRef} transform="translate(88, 184)">
            <circle cx="0" cy="0" r="12" fill="#0b0d10" />
            <circle cx="0" cy="0" r="10.2" fill="url(#goldJointGrad)" />
            <circle
              cx="0"
              cy="0"
              r="7.2"
              fill="none"
              stroke="rgba(255, 255, 255, 0.22)"
              strokeWidth="0.8"
            />
            <circle
              cx="0"
              cy="0"
              r="3.2"
              fill="#181c20"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="0.7"
            />
          </g>

          {/* Lamp Head (IK-driven Neck Pivot + Shade + Inner Bowl + Bulb) */}
          <g
            ref={headPivotRef}
            className="lamp-head-pivot"
            transform="translate(135, 99)"
            onClick={() => triggerSwitchClick(true)}
            style={{ cursor: 'pointer' }}
          >
            {/* Neck connector collar */}
            <circle cx="0" cy="0" r="5" fill="#171b20" />
            <circle cx="0" cy="0" r="3.1" fill="url(#goldJointGrad)" />

            <g transform="translate(39, 27) rotate(18)">
              {/* Concave Inner Bowl - Off Base */}
              <ellipse cx="0" cy="10" rx="53" ry="18.5" fill="url(#innerBowlOffGrad)" />

              {/* Concave Inner Bowl - Lit Overlay */}
              <ellipse
                ref={innerLitRef}
                cx="0"
                cy="10"
                rx="53"
                ry="18.5"
                fill="url(#innerBowlOnGrad)"
                style={{ opacity: 0 }}
              />

              {/* Bulb Socket */}
              <rect x="-5.5" y="-11" width="11" height="6" rx="2" fill="#2b313a" />

              {/* Unlit Glass Bulb */}
              <g>
                <circle cx="0" cy="-1" r="10" fill="url(#bulbOffGrad)" />
                <path
                  d="M -3.5 -2 Q 0 -6 3.5 -2"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
                <circle cx="-3.5" cy="-4.5" r="2.2" fill="rgba(255,255,255,0.22)" />
              </g>

              {/* Warm Filament Afterglow on Turn-Off */}
              <circle
                ref={bulbEmberRef}
                cx="0"
                cy="-1"
                r="14"
                fill="url(#bulbEmberGrad)"
                style={{ opacity: 0 }}
              />

              {/* Lit Bulb Core & Halo */}
              <g ref={bulbLitRef} style={{ opacity: 0 }}>
                <circle
                  ref={bulbHaloRef}
                  cx="0"
                  cy="-1"
                  r="34"
                  fill="url(#bulbHaloGrad)"
                />
                <circle
                  ref={bulbCoreRef}
                  cx="0"
                  cy="-1"
                  r="10.5"
                  fill="url(#bulbLitCoreGrad)"
                  filter="url(#bulbGlowFilter)"
                />
              </g>

              {/* Outer Glossy Black Dome Shell */}
              <path
                d="M -55 10 C -53 -32, -26 -54, 0 -54 C 26 -54, 53 -32, 55 10 A 55 19 0 0 0 -55 10 Z"
                fill="url(#domeShellGrad)"
              />

              {/* Glossy Dome Specular Highlight */}
              <path
                d="M -36 -19 C -24 -40, 8 -46, 30 -28"
                fill="none"
                stroke="rgba(255, 255, 255, 0.24)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M -46 3 C -44 -14, -36 -28, -24 -36"
                fill="none"
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />

              {/* Gold Rim Trim Around Mouth Opening */}
              <ellipse
                cx="0"
                cy="10"
                rx="54"
                ry="18.8"
                fill="none"
                stroke="url(#goldRimGrad)"
                strokeWidth="2.6"
              />
              <path
                d="M -53.5 10 A 53.5 18.5 0 0 1 53.5 10"
                fill="none"
                stroke="rgba(254, 240, 138, 0.5)"
                strokeWidth="1.2"
              />
            </g>
          </g>

          {/* Physics-Driven Flexible Pull Cord & Gold Knob */}
          <g className="lamp-cord-pivot">
            {/* Translucent interaction circle around knob */}
            <circle
              ref={knobHaloRef}
              className="lamp-knob-halo"
              cx="171.5"
              cy="210.6"
              r="16"
              fill="rgba(255, 255, 255, 0.14)"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="1"
            />

            {/* Flexible quadratic Bezier cord */}
            <path
              ref={cordShadowRef}
              d="M 171.5 133.6 Q 171.5 168.6 171.5 203.6"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              ref={cordCoreRef}
              d="M 170.9 133.6 Q 170.9 168.6 170.9 203.6"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Top cord bead near socket */}
            <circle ref={cordTopBeadRef} cx="171.5" cy="135.6" r="2.2" fill="#e2e8f0" />

            {/* Gold Pull Switch Knob */}
            <g ref={knobGroupRef} transform="translate(171.5, 203.6)">
              <rect x="-3" y="-2.5" width="6" height="3.5" rx="1.5" fill="#d97706" />
              <rect
                x="-5"
                y="0"
                width="10"
                height="13.5"
                rx="5"
                fill="url(#knobGoldGrad)"
              />
              <line
                x1="-2"
                y1="3"
                x2="-2"
                y2="10"
                stroke="rgba(255, 255, 255, 0.55)"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>

        {/* Accessible Drag & Click Pull-Cord Hitbox */}
        <button
          ref={hitboxRef}
          type="button"
          className="lamp-pull-hitbox"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          onMouseEnter={handleCordMouseEnter}
          onMouseLeave={() => setIsHovered(false)}
          aria-label={isOn ? 'Pull cord to turn off lamp' : 'Pull cord to turn on lamp'}
          aria-pressed={isOn}
          title={isOn ? 'Pull or click to turn off' : 'Pull or click to turn on'}
        />
      </div>
    </div>
  );
};

export default Lamp;
