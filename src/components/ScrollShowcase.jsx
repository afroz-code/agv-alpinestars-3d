import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  CALLOUT_STAGES,
  EXPLODED_HOTSPOTS,
  FRAME_COUNT,
  HELMETS,
} from '../data/helmets';
import { soundEngine } from '../utils/soundEngine';

const MILESTONE_THRESHOLDS = [0.25, 0.52, 0.78, 0.96];

/**
 * Computes smooth fade-in / hold / fade-out opacity for a normalized scroll range.
 */
function getStageVisibility(progress, [start, end], { isHero = false } = {}) {
  if (isHero) {
    if (progress <= 0.11) return { opacity: 1, y: 0 };
    if (progress >= end) return { opacity: 0, y: -22 };
    const t = (progress - 0.11) / (end - 0.11);
    const eased = t * t * (3 - 2 * t);
    return { opacity: 1 - eased, y: -22 * eased };
  }

  const span = end - start;
  const fade = span * 0.22;

  if (progress <= start || progress >= end) {
    const dir = progress <= start ? 20 : -20;
    return { opacity: 0, y: dir };
  }

  if (progress < start + fade) {
    const t = (progress - start) / fade;
    const eased = t * t * (3 - 2 * t);
    return { opacity: eased, y: 20 * (1 - eased) };
  }

  if (progress > end - fade) {
    const t = (end - progress) / fade;
    const eased = t * t * (3 - 2 * t);
    return { opacity: eased, y: -20 * (1 - eased) };
  }

  return { opacity: 1, y: 0 };
}

export default function ScrollShowcase({
  framesRef,
  isReady,
  activeHelmet,
  onSelectHelmet,
}) {
  const wrapperRef = useRef(null);
  const canvasStageRef = useRef(null);
  const canvasRef = useRef(null);
  const hotspotsLayerRef = useRef(null);
  const auraRef = useRef(null);
  const calloutsLayerRef = useRef(null);
  const calloutRefs = useRef([]);
  const progressBarRef = useRef(null);
  const frameCounterRef = useRef(null);
  const percentCounterRef = useRef(null);
  const velocityBarRef = useRef(null);
  const railDotRefs = useRef([]);

  const targetProgressRef = useRef(0);
  const lerpedProgressRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const prevMilestoneProgressRef = useRef(0);
  const viewportRef = useRef({ width: 0, height: 0, dpr: 1 });

  // Smooth cursor parallax refs (desktop pointer: fine only)
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  const [pinnedHotspot, setPinnedHotspot] = useState(null);
  const [hoveredHotspot, setHoveredHotspot] = useState(null);
  const [hotspotsVisible, setHotspotsVisible] = useState(false);
  const hotspotsVisibleRef = useRef(false);

  const activeHotspot = pinnedHotspot ?? hoveredHotspot;
  const activeData = HELMETS[activeHelmet];

  const syncHotspotFrameRect = useCallback((drawX, drawY, drawW, drawH) => {
    const layer = hotspotsLayerRef.current;
    if (!layer) return;
    layer.style.left = `${drawX.toFixed(1)}px`;
    layer.style.top = `${drawY.toFixed(1)}px`;
    layer.style.width = `${drawW.toFixed(1)}px`;
    layer.style.height = `${drawH.toFixed(1)}px`;
  }, []);

  const drawCanvas = useCallback(
    (normalizedProgress) => {
      const canvas = canvasRef.current;
      const frames = framesRef.current;
      if (!canvas || !frames) return;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const { width: vw, height: vh } = viewportRef.current;
      if (vw === 0 || vh === 0) return;

      const exactIndex = normalizedProgress * (FRAME_COUNT - 1);
      const baseIndex = Math.min(FRAME_COUNT - 1, Math.max(0, Math.floor(exactIndex)));
      const nextIndex = Math.min(FRAME_COUNT - 1, baseIndex + 1);
      const blend = exactIndex - baseIndex;

      const baseImg = frames[baseIndex];
      if (!baseImg || !baseImg.complete || baseImg.naturalWidth === 0) return;

      const nextImg = frames[nextIndex];

      // Clear full canvas with obsidian background
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#080A0C';
      ctx.fillRect(0, 0, vw, vh);

      // Aspect-ratio locked `contain` layout with gentle studio margin so the
      // hero headline and bottom callout cards frame both helmets cleanly
      const imgAspect = baseImg.naturalWidth / baseImg.naturalHeight;
      const vpAspect = vw / vh;
      const isLandscape = vpAspect >= 1.1;
      const frameScale = isLandscape ? 0.84 : 0.96;

      let drawW;
      let drawH;
      if (vpAspect > imgAspect) {
        drawH = vh * frameScale;
        drawW = drawH * imgAspect;
      } else {
        drawW = vw * frameScale;
        drawH = drawW / imgAspect;
      }

      const drawX = (vw - drawW) / 2;
      const verticalAnchor = isLandscape ? 0.48 : 0.46;
      const drawY = (vh - drawH) * verticalAnchor;

      // Sync hotspot overlay strictly to the drawn canvas frame rectangle
      syncHotspotFrameRect(drawX, drawY, drawW, drawH);

      // Base sequential frame
      ctx.drawImage(baseImg, drawX, drawY, drawW, drawH);

      // Subtle fractional cross-blend for ultra-fluid motion during slow scrubbing
      if (
        blend > 0.02 &&
        nextIndex !== baseIndex &&
        nextImg &&
        nextImg.complete &&
        nextImg.naturalWidth > 0
      ) {
        ctx.globalAlpha = blend;
        ctx.drawImage(nextImg, drawX, drawY, drawW, drawH);
        ctx.globalAlpha = 1;
      }

      // Targeted dark radial vignette in the frame's bottom-right corner so the
      // corner edge and faint studio mark dissolve cleanly into #080A0C
      const cornerX = drawX + drawW * 0.906;
      const cornerY = drawY + drawH * 0.833;
      const cornerRadius = drawW * 0.095;
      const cornerGrad = ctx.createRadialGradient(
        cornerX,
        cornerY,
        cornerRadius * 0.28,
        cornerX,
        cornerY,
        cornerRadius
      );
      cornerGrad.addColorStop(0, 'rgba(8, 10, 12, 1)');
      cornerGrad.addColorStop(0.55, 'rgba(8, 10, 12, 0.96)');
      cornerGrad.addColorStop(0.82, 'rgba(8, 10, 12, 0.45)');
      cornerGrad.addColorStop(1, 'rgba(8, 10, 12, 0)');
      ctx.fillStyle = cornerGrad;
      ctx.fillRect(
        cornerX - cornerRadius,
        cornerY - cornerRadius,
        cornerRadius * 2,
        cornerRadius * 2
      );

      // Soft bottom-right outer edge vignette to merge studio floor smoothly
      const brEdge = ctx.createRadialGradient(
        drawX + drawW,
        drawY + drawH,
        0,
        drawX + drawW,
        drawY + drawH,
        drawW * 0.22
      );
      brEdge.addColorStop(0, 'rgba(8, 10, 12, 0.92)');
      brEdge.addColorStop(0.55, 'rgba(8, 10, 12, 0.42)');
      brEdge.addColorStop(1, 'rgba(8, 10, 12, 0)');
      ctx.fillStyle = brEdge;
      ctx.fillRect(drawX, drawY, drawW, drawH);

      // Delicate edge feathering so the 16:9 canvas frame never reveals hard seams
      const featherX = Math.max(24, drawW * 0.075);
      const leftGrad = ctx.createLinearGradient(drawX, 0, drawX + featherX, 0);
      leftGrad.addColorStop(0, '#080A0C');
      leftGrad.addColorStop(1, 'rgba(8, 10, 12, 0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(drawX, drawY, featherX, drawH);

      const rightGrad = ctx.createLinearGradient(
        drawX + drawW,
        0,
        drawX + drawW - featherX,
        0
      );
      rightGrad.addColorStop(0, '#080A0C');
      rightGrad.addColorStop(1, 'rgba(8, 10, 12, 0)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(drawX + drawW - featherX, drawY, featherX, drawH);

      const featherYTop = Math.max(28, drawH * 0.11);
      const topGrad = ctx.createLinearGradient(0, drawY, 0, drawY + featherYTop);
      topGrad.addColorStop(0, '#080A0C');
      topGrad.addColorStop(1, 'rgba(8, 10, 12, 0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(drawX, drawY, drawW, featherYTop);

      const featherYBottom = Math.max(28, drawH * 0.12);
      const bottomGrad = ctx.createLinearGradient(
        0,
        drawY + drawH,
        0,
        drawY + drawH - featherYBottom
      );
      bottomGrad.addColorStop(0, '#080A0C');
      bottomGrad.addColorStop(1, 'rgba(8, 10, 12, 0)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(drawX, drawY + drawH - featherYBottom, drawW, featherYBottom);
    },
    [framesRef, syncHotspotFrameRect]
  );

  const updateOverlays = useCallback((p, velocity) => {
    CALLOUT_STAGES.forEach((stage, idx) => {
      const el = calloutRefs.current[idx];
      if (el) {
        const { opacity, y } = getStageVisibility(p, stage.range, {
          isHero: stage.id === 'hero',
        });
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        el.style.pointerEvents = opacity > 0.35 ? 'auto' : 'none';
      }

      const dot = railDotRefs.current[idx];
      if (dot) {
        const active =
          p >= stage.range[0] - 0.03 && p <= stage.range[1] + 0.03;
        dot.classList.toggle('is-active', active);
      }
    });

    // Exploded-view hotspots appear cleanly from 78% to 100%
    const layer = hotspotsLayerRef.current;
    if (layer) {
      const hsOpacity = p <= 0.74 ? 0 : p >= 0.8 ? 1 : (p - 0.74) / 0.06;
      layer.style.opacity = hsOpacity.toFixed(3);
      const shouldEnable = p >= 0.78;
      if (shouldEnable !== hotspotsVisibleRef.current) {
        hotspotsVisibleRef.current = shouldEnable;
        setHotspotsVisible(shouldEnable);
        if (!shouldEnable) {
          setPinnedHotspot(null);
          setHoveredHotspot(null);
        }
      }
    }

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
    }

    if (frameCounterRef.current) {
      const frameNum = Math.min(FRAME_COUNT, Math.max(1, Math.round(p * (FRAME_COUNT - 1)) + 1));
      frameCounterRef.current.textContent = `${String(frameNum).padStart(3, '0')} / ${FRAME_COUNT}`;
    }

    if (percentCounterRef.current) {
      percentCounterRef.current.textContent = `${String(Math.round(p * 100)).padStart(2, '0')}%`;
    }

    if (velocityBarRef.current) {
      const velScale = Math.min(1, velocity * 16);
      velocityBarRef.current.style.transform = `scaleX(${Math.max(0.08, velScale).toFixed(3)})`;
      velocityBarRef.current.style.opacity = (0.28 + velScale * 0.72).toFixed(2);
    }

    // Trigger subtle procedural Web Audio cues when crossing disassembly milestones
    const prevP = prevMilestoneProgressRef.current;
    MILESTONE_THRESHOLDS.forEach((threshold, idx) => {
      const crossedUp = prevP < threshold && p >= threshold;
      const crossedDown = prevP > threshold && p <= threshold;
      if (crossedUp || crossedDown) {
        soundEngine.playMilestoneCue(idx);
      }
    });
    prevMilestoneProgressRef.current = p;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const finePointer =
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      viewportRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      lastDrawnFrameRef.current = -1;
      if (isReady) {
        drawCanvas(lerpedProgressRef.current);
      }
    };

    const handleScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const maxScroll = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / maxScroll));
      targetProgressRef.current = raw;
    };

    const handlePointerMove = (e) => {
      if (!finePointer) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerTargetRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerTargetRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    resize();
    handleScroll();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    if (finePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('mouseleave', handlePointerLeave);
    }

    let rafId = 0;

    const tick = () => {
      const target = targetProgressRef.current;
      const current = lerpedProgressRef.current;
      const delta = target - current;

      if (Math.abs(delta) > 0.0004) {
        const next = current + delta * 0.085;
        lerpedProgressRef.current = Math.abs(target - next) < 0.0004 ? target : next;
      } else {
        lerpedProgressRef.current = target;
      }

      const p = lerpedProgressRef.current;
      const velocity = Math.abs(delta);
      if (isReady && (Math.abs(p - lastDrawnFrameRef.current) > 0.0003 || velocity > 0.001)) {
        drawCanvas(p);
        updateOverlays(p, velocity);
        lastDrawnFrameRef.current = p;
      } else if (isReady && lastDrawnFrameRef.current === -1) {
        drawCanvas(p);
        updateOverlays(p, 0);
        lastDrawnFrameRef.current = p;
      } else if (velocityBarRef.current) {
        velocityBarRef.current.style.transform = 'scaleX(0.08)';
        velocityBarRef.current.style.opacity = '0.28';
      }

      // Smooth subtle 3D mouse parallax (desktop pointer: fine only)
      if (finePointer) {
        const pt = pointerTargetRef.current;
        const pc = pointerCurrentRef.current;
        pc.x += (pt.x - pc.x) * 0.065;
        pc.y += (pt.y - pc.y) * 0.065;

        if (canvasStageRef.current) {
          const tx = (pc.x * 10).toFixed(2);
          const ty = (pc.y * 6).toFixed(2);
          const ry = (pc.x * 1.35).toFixed(2);
          const rx = (-pc.y * 0.95).toFixed(2);
          canvasStageRef.current.style.transform = `perspective(1400px) translate3d(${tx}px, ${ty}px, 0) rotateY(${ry}deg) rotateX(${rx}deg) scale(1.015)`;
        }

        if (calloutsLayerRef.current) {
          const cx = (pc.x * -6).toFixed(2);
          const cy = (pc.y * -4).toFixed(2);
          calloutsLayerRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        }

        if (auraRef.current) {
          const ax = (pc.x * 18).toFixed(1);
          const ay = (pc.y * 12).toFixed(1);
          auraRef.current.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      if (finePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('mouseleave', handlePointerLeave);
      }
    };
  }, [isReady, drawCanvas, updateOverlays]);

  const jumpToStage = useCallback((scrollTarget) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const maxScroll = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const targetTop = wrapper.offsetTop + maxScroll * scrollTarget;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  }, []);

  const handleHotspotEnter = (id) => {
    setHoveredHotspot(id);
    if (!pinnedHotspot) {
      soundEngine.playHotspotPing();
    }
  };

  const handleHotspotClick = (id) => {
    setPinnedHotspot((prev) => {
      const next = prev === id ? null : id;
      if (next) soundEngine.playHotspotPing();
      return next;
    });
  };

  // Dismiss any pinned hotspot when clicking outside on the canvas or pressing Escape
  useEffect(() => {
    if (!pinnedHotspot) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setPinnedHotspot(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pinnedHotspot]);

  const isAgv = activeHelmet === 'agv';

  return (
    <section
      id="showcase"
      ref={wrapperRef}
      className="scroll-showcase"
      aria-label="3D Dual Racing Helmet Scroll Disassembly"
    >
      {/* Anchor for the Navbar "Engineering" link */}
      <div id="engineering" className="scroll-anchor-engineering" aria-hidden="true" />

      <div className="sticky-viewport">
        {/* Dynamic studio rim glow reacting to the selected helmet + subtle parallax */}
        <div
          ref={auraRef}
          className={`studio-aura ${isAgv ? 'is-agv' : 'is-alpinestars'}`}
          aria-hidden="true"
        />

        {/* Parallax Stage holding both Canvas and image-locked Hotspots */}
        <div ref={canvasStageRef} className="canvas-parallax-stage">
          {/* Full-screen centered 60 FPS Canvas */}
          <canvas ref={canvasRef} className="helmet-canvas" />

          {/* Invisible left/right click zones for quick helmet selection on desktop */}
          <div className="canvas-quick-pick" aria-hidden="true">
            <button
              type="button"
              tabIndex={-1}
              className="quick-pick-zone"
              onClick={() => {
                setPinnedHotspot(null);
                onSelectHelmet('agv');
              }}
              title="Highlight AGV Pista GP RR"
            />
            <button
              type="button"
              tabIndex={-1}
              className="quick-pick-zone"
              onClick={() => {
                setPinnedHotspot(null);
                onSelectHelmet('alpinestars');
              }}
              title="Highlight Alpinestars Supertech R10"
            />
          </div>

          {/* Interactive Exploded-View Hotspots (locked to image rect, visible >= 78%) */}
          <div
            ref={hotspotsLayerRef}
            className={`hotspots-layer ${hotspotsVisible ? 'is-interactive' : ''}`}
            aria-label="Exploded view component hotspots"
          >
            {EXPLODED_HOTSPOTS.map((spot) => {
              const isOpen = activeHotspot === spot.id;
              return (
                <div
                  key={spot.id}
                  className={`hotspot-anchor ${isOpen ? 'is-open' : ''}`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  onMouseEnter={() => hotspotsVisible && handleHotspotEnter(spot.id)}
                  onMouseLeave={() =>
                    setHoveredHotspot((prev) => (prev === spot.id ? null : prev))
                  }
                >
                  <button
                    type="button"
                    id={`hotspot-pin-${spot.id}`}
                    className={`hotspot-pin hotspot-pin--${spot.accent} ${isOpen ? 'is-open' : ''}`}
                    aria-expanded={isOpen}
                    aria-label={`${spot.title}: ${spot.description}`}
                    tabIndex={hotspotsVisible ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleHotspotClick(spot.id);
                    }}
                    onFocus={(e) => {
                      if (hotspotsVisible && e.currentTarget.matches(':focus-visible')) {
                        handleHotspotEnter(spot.id);
                      }
                    }}
                    onBlur={() =>
                      setHoveredHotspot((prev) => (prev === spot.id ? null : prev))
                    }
                  >
                    <span className="hotspot-ring" aria-hidden="true" />
                    <span className="hotspot-core" aria-hidden="true" />
                  </button>

                  <div
                    role="tooltip"
                    className={`hotspot-tooltip glass-surface hotspot-tooltip--${spot.tooltipAlign} hotspot-tooltip--${spot.accent} ${
                      isOpen ? 'is-open' : ''
                    }`}
                  >
                    <p className="hotspot-tooltip-title">{spot.title}</p>
                    <p className="hotspot-tooltip-desc">{spot.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scroll-Synced Feature Callouts */}
        <div ref={calloutsLayerRef} className="callouts-layer">
          {/* 0% - 20% Hero Callout */}
          <div
            ref={(el) => (calloutRefs.current[0] = el)}
            className="callout callout--hero"
          >
            <div className="hero-top">
              <p className="hero-eyebrow">
                {activeData.name} · {activeData.edition}
              </p>
              <h1 className="hero-title">Engineered for 300+ KM/H</h1>
            </div>

            <div className="hero-bottom">
              <p className="hero-subtitle">{CALLOUT_STAGES[0].subtitle}</p>
              <button
                type="button"
                id="scroll-disassemble-cue"
                className="scroll-cue"
                onClick={() => jumpToStage(0.365)}
              >
                <span className="scroll-cue-label">Scroll to Disassemble</span>
                <span className="scroll-cue-line" aria-hidden="true">
                  <ChevronDown size={15} strokeWidth={2} />
                </span>
              </button>
            </div>
          </div>

          {/* 25% - 48% Shell Callout */}
          <article
            ref={(el) => (calloutRefs.current[1] = el)}
            className="callout callout--feature callout--align-bottom"
            style={{ opacity: 0 }}
          >
            <div className={`callout-card glass-surface ${isAgv ? 'is-emerald' : 'is-red'}`}>
              <span className="callout-index">{CALLOUT_STAGES[1].label}</span>
              <h2 className="callout-title">{CALLOUT_STAGES[1].title}</h2>
              <p className="callout-subtitle">{CALLOUT_STAGES[1].subtitle}</p>
              <p className="callout-detail">
                {CALLOUT_STAGES[1].helmetNote[activeHelmet]}
              </p>
            </div>
          </article>

          {/* 52% - 74% Visor Callout */}
          <article
            ref={(el) => (calloutRefs.current[2] = el)}
            className="callout callout--feature callout--align-bottom"
            style={{ opacity: 0 }}
          >
            <div className={`callout-card glass-surface ${isAgv ? 'is-emerald' : 'is-red'}`}>
              <span className="callout-index">{CALLOUT_STAGES[2].label}</span>
              <h2 className="callout-title">{CALLOUT_STAGES[2].title}</h2>
              <p className="callout-subtitle">{CALLOUT_STAGES[2].subtitle}</p>
              <p className="callout-detail">
                {CALLOUT_STAGES[2].helmetNote[activeHelmet]}
              </p>
            </div>
          </article>

          {/* 78% - 96% Liner & Spoiler Callout */}
          <article
            ref={(el) => (calloutRefs.current[3] = el)}
            className="callout callout--feature callout--align-bottom"
            style={{ opacity: 0 }}
          >
            <div className={`callout-card glass-surface ${isAgv ? 'is-emerald' : 'is-red'}`}>
              <span className="callout-index">{CALLOUT_STAGES[3].label}</span>
              <h2 className="callout-title">{CALLOUT_STAGES[3].title}</h2>
              <p className="callout-subtitle">{CALLOUT_STAGES[3].subtitle}</p>
              <p className="callout-detail">
                {CALLOUT_STAGES[3].helmetNote[activeHelmet]}
              </p>
            </div>
          </article>
        </div>

        {/* Right-side interactive scroll progress rail */}
        <aside className="progress-rail" aria-label="Disassembly progress">
          <div className="rail-track" aria-hidden="true">
            <div ref={progressBarRef} className="rail-fill" />
          </div>
          <div className="rail-dots">
            {CALLOUT_STAGES.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                id={`rail-dot-${stage.id}`}
                ref={(el) => (railDotRefs.current[idx] = el)}
                className={`rail-dot ${idx === 0 ? 'is-active' : ''}`}
                aria-label={`Jump to ${stage.label}`}
                title={stage.label}
                onClick={() => jumpToStage(stage.scrollTarget)}
              />
            ))}
          </div>
        </aside>

        {/* Bottom-left minimal telemetry readout + velocity micro-bar */}
        <div className="telemetry-hud" aria-hidden="true">
          <span className="telemetry-helmet">
            <span className={`option-swatch ${isAgv ? 'option-swatch--emerald' : 'option-swatch--red'}`} />
            {activeData.shortName}
          </span>
          <span className="telemetry-divider">/</span>
          <span ref={frameCounterRef} className="telemetry-mono">
            001 / {FRAME_COUNT}
          </span>
          <span className="telemetry-divider">·</span>
          <span ref={percentCounterRef} className="telemetry-mono">
            00%
          </span>
          <span className="telemetry-velocity-track">
            <span ref={velocityBarRef} className="telemetry-velocity-fill" />
          </span>
        </div>
      </div>
    </section>
  );
}
