import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Paintbrush,
  Film,
  ChevronLeft,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

const CHAPTER_SECONDS = 4.2;

export default function ChronoCinema({ onSelectGeneration }) {
  const { generations, shiftEra, colorMode } = useGenOs();
  const canvasRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Explicit Autoplay setting (On by default unless saved Off or Reduced Motion is enabled).
  // Autoplay only advances chapters on this canvas stage—never alters global page theme colors.
  const [autoplay, setAutoplay] = useState(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('genos_reel_autoplay');
    return saved === null ? true : saved === 'true';
  });

  const [playing, setPlaying] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) return false;
    const saved = localStorage.getItem('genos_reel_autoplay');
    return saved === null ? true : saved === 'true';
  });

  const [soundOn, setSoundOn] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(6); // Start spotlighting Gen Z (1997-2012)
  const [progress, setProgress] = useState(6 / 11);
  const elapsedRef = useRef(6 * CHAPTER_SECONDS);
  const audioCtxRef = useRef(null);
  const lastSoundChapterRef = useRef(-1);

  const totalChapters = generations.length || 11;
  const totalDuration = totalChapters * CHAPTER_SECONDS;
  const currentGen = generations[chapterIdx] || generations[0];

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setPlaying(false);
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const toggleAutoplay = () => {
    if (prefersReducedMotion) return;
    setAutoplay((prev) => {
      const next = !prev;
      localStorage.setItem('genos_reel_autoplay', String(next));
      setPlaying(next);
      return next;
    });
  };

  const playSubtleChime = (rank) => {
    if (!soundOn || prefersReducedMotion) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = rank >= 9 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(220 + rank * 26, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.032, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Ignore audio blocks when user hasn't interacted yet
    }
  };

  useEffect(() => {
    if (playing && soundOn && chapterIdx !== lastSoundChapterRef.current) {
      lastSoundChapterRef.current = chapterIdx;
      playSubtleChime(chapterIdx + 1);
    }
  }, [chapterIdx, soundOn, playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || generations.length === 0) return;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let lastTs = performance.now();

    const stars = Array.from({ length: 48 }, (_, i) => ({
      xNorm: ((i * 73) % 100) / 100,
      yNorm: ((i * 41) % 100) / 100,
      speed: 0.024 + (i % 5) * 0.011,
      r: 1.2 + (i % 3) * 0.85,
    }));

    const drawFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const activeMotion = playing && !prefersReducedMotion;
      const t = activeMotion ? now * 0.001 : 2.6 + chapterIdx * 0.6;

      if (activeMotion) {
        elapsedRef.current = (elapsedRef.current + dt) % totalDuration;
        const idx = Math.floor(elapsedRef.current / CHAPTER_SECONDS) % totalChapters;
        setChapterIdx((prev) => (prev !== idx ? idx : prev));
        const quantized = Math.round((elapsedRef.current / totalDuration) * 160) / 160;
        setProgress((prev) => (prev !== quantized ? quantized : prev));
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (
        w > 0 &&
        h > 0 &&
        (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr))
      ) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const activeIdx = Math.floor(elapsedRef.current / CHAPTER_SECONDS) % totalChapters;
      const active = generations[activeIdx] || generations[0];
      const accent = active?.badgeColor || '#544cb0';
      const rank = active?.rank || 7;
      const localPhase = (elapsedRef.current % CHAPTER_SECONDS) / CHAPTER_SECONDS;
      const isLight = colorMode === 'light';

      // High-contrast stage backdrop
      const bg = ctx.createLinearGradient(0, 0, w, h);
      if (isLight) {
        bg.addColorStop(0, '#eef2ff');
        bg.addColorStop(1, '#dbe6fa');
      } else {
        bg.addColorStop(0, '#070b15');
        bg.addColorStop(1, '#121a2e');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w < 500 ? w * 0.54 : w * 0.68;
      const cy = h * 0.45;
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.56);
      glow.addColorStop(0, isLight ? `${accent}3b` : `${accent}54`);
      glow.addColorStop(0.5, `${accent}1c`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Ambient stars / grain particles
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const px = ((s.xNorm + t * s.speed * (0.4 + rank * 0.08)) % 1) * w;
        const py = s.yNorm * h;
        ctx.fillStyle = `${accent}${isLight ? '78' : 'aa'}`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Era-specific procedural motion artwork
      ctx.save();
      const baseR = Math.min(w, h) * 0.27;

      if (rank <= 3) {
        // 1883-1945: Rotating film reel + radio broadcast waves
        for (let ring = 1; ring <= 4; ring += 1) {
          const pulse = ((t * 0.45 + ring * 0.25) % 1) * baseR * 1.65;
          const alphaHex = Math.round((1 - pulse / (baseR * 1.65)) * 170)
            .toString(16)
            .padStart(2, '0');
          ctx.strokeStyle = `${accent}${alphaHex}`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, pulse + 10, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.65);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k += 1) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * baseR * 0.36, Math.sin(a) * baseR * 0.36, baseR * 0.14, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (rank <= 5) {
        // 1946-1980: Vinyl arc & equalizer bars
        const bars = 18;
        const span = Math.min(w * 0.56, 260);
        const startX = cx - span / 2;
        const barW = span / bars - 4;
        for (let b = 0; b < bars; b += 1) {
          const amp = (0.28 + 0.68 * Math.abs(Math.sin(t * 3.1 + b * 0.55))) * baseR * 1.12;
          ctx.fillStyle = `${accent}${b % 2 === 0 ? 'd0' : '88'}`;
          ctx.fillRect(startX + b * (barW + 4), cy + baseR * 0.48 - amp, barW, amp);
        }
        ctx.strokeStyle = `${accent}70`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy - baseR * 0.14, baseR * 0.9, t, t + Math.PI * 1.4);
        ctx.stroke();
      } else if (rank <= 8) {
        // 1981-2024: Digital aurora wave ribbons + orbiting nodes
        for (let wave = 0; wave < 4; wave += 1) {
          ctx.beginPath();
          ctx.strokeStyle = `${accent}${wave === 0 ? 'e0' : '66'}`;
          ctx.lineWidth = wave === 0 ? 2.5 : 1.4;
          for (let x = 0; x <= w; x += 10) {
            const y =
              cy +
              Math.sin(x * 0.015 + t * (2.0 + wave * 0.35) + wave) * (baseR * 0.4) +
              Math.cos(x * 0.008 - t * 1.3) * (baseR * 0.22);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let n = 0; n < 3; n += 1) {
          const ang = t * 1.05 + (n * Math.PI * 2) / 3;
          const nx = cx + Math.cos(ang) * baseR * 0.92;
          const ny = cy + Math.sin(ang) * baseR * 0.5;
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(nx, ny, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // 2025-2069: 3D wireframe globe + future horizon grid
        const horizon = h * 0.62;
        ctx.strokeStyle = `${accent}40`;
        ctx.lineWidth = 1;
        for (let i = -6; i <= 6; i += 1) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + i * 24, horizon);
          ctx.lineTo(w * 0.5 + i * 94, h);
          ctx.stroke();
        }
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.7;
        const sr = baseR * 0.86;
        ctx.beginPath();
        ctx.arc(cx, cy - 8, sr, 0, Math.PI * 2);
        ctx.stroke();
        for (let lon = 0; lon < 4; lon += 1) {
          const rx = Math.abs(Math.cos(t * 0.8 + (lon * Math.PI) / 4)) * sr;
          ctx.beginPath();
          ctx.ellipse(cx, cy - 8, Math.max(2, rx), sr, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let lat = -1; lat <= 1; lat += 1) {
          const ly = cy - 8 + lat * sr * 0.44;
          const lw = Math.sqrt(Math.max(0, sr * sr - (lat * sr * 0.44) ** 2));
          ctx.beginPath();
          ctx.ellipse(cx, ly, lw, lw * 0.2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Subtle animated year watermark
      if (active) {
        const interpYear = Math.round(active.startYear + (active.endYear - active.startYear) * localPhase);
        ctx.save();
        ctx.font = `800 ${Math.min(72, Math.max(38, w * 0.11))}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.12)';
        ctx.textAlign = 'right';
        ctx.fillText(String(interpYear), w - 16, Math.max(54, h * 0.25));
        ctx.restore();
      }

      if (activeMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [generations, playing, prefersReducedMotion, chapterIdx, totalChapters, totalDuration, colorMode]);

  const jumpToChapter = (idx) => {
    const safeIdx = ((idx % totalChapters) + totalChapters) % totalChapters;
    elapsedRef.current = safeIdx * CHAPTER_SECONDS + 0.05;
    setChapterIdx(safeIdx);
    setProgress(elapsedRef.current / totalDuration);
  };

  if (!currentGen) return null;

  const epochLabel =
    currentGen.rank <= 4 ? 'Past' : currentGen.rank <= 8 ? 'Present' : 'Future (Projected)';

  return (
    <div className="genos-surface flex min-w-0 w-full max-w-full flex-col overflow-hidden">
      {/* Motion Visual Stage */}
      <div className="relative aspect-[16/10] w-full min-w-0 sm:aspect-[16/9]">
        <canvas ref={canvasRef} className="block h-full w-full" aria-label={`Animated cultural preview for ${currentGen.name}`} />

        {/* Readability gradient overlay */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              colorMode === 'light'
                ? 'linear-gradient(180deg, rgba(248,250,252,0.06) 0%, rgba(248,250,252,0.82) 100%)'
                : 'linear-gradient(180deg, rgba(11,15,23,0.12) 0%, rgba(11,15,23,0.86) 100%)',
          }}
        />

        {/* Top HUD Controls: Epoch Badge + Autoplay Toggle + Sound */}
        <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
              color: 'var(--text-primary)',
            }}
          >
            <Film size={13} style={{ color: currentGen.badgeColor }} aria-hidden="true" />
            <span>Time Reel · {epochLabel}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              role="switch"
              aria-checked={autoplay && !prefersReducedMotion}
              disabled={prefersReducedMotion}
              onClick={toggleAutoplay}
              title={
                prefersReducedMotion
                  ? 'Autoplay disabled while Reduced Motion is turned on'
                  : 'Automatically advance through all 11 eras'
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md transition-colors disabled:opacity-50"
              style={{
                borderColor:
                  autoplay && !prefersReducedMotion ? currentGen.badgeColor : 'var(--border-color)',
                backgroundColor:
                  autoplay && !prefersReducedMotion
                    ? currentGen.badgeColor
                    : 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
                color: autoplay && !prefersReducedMotion ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    autoplay && !prefersReducedMotion ? '#ffffff' : 'var(--text-muted)',
                }}
                aria-hidden="true"
              />
              <span>Autoplay: {autoplay && !prefersReducedMotion ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Mute ambient chime' : 'Enable ambient chime'}
              title={soundOn ? 'Mute ambient chime' : 'Enable subtle chapter chime'}
              className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border backdrop-blur-md"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
                color: 'var(--text-primary)',
              }}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </div>

        {/* Center Play Trigger when Paused */}
        {!playing && !prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label="Play Time Reel"
            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-md transition-transform hover:scale-105"
            style={{
              backgroundColor: currentGen.badgeColor,
              borderColor: 'rgba(255,255,255,0.35)',
            }}
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            <span>Play Reel</span>
          </button>
        )}

        {/* Active Chapter Overlay Info */}
        <div className="absolute bottom-3 left-3.5 right-3.5">
          <span
            className="inline-block rounded-md px-2.5 py-0.5 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: currentGen.badgeColor }}
          >
            {currentGen.startYear}–{currentGen.endYear} · #{currentGen.rank} of 11
          </span>
          <h2
            className="mt-1 font-display text-lg font-bold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {currentGen.name}
          </h2>
        </div>
      </div>

      {/* Theater Control Deck */}
      <div
        className="min-w-0 space-y-3 border-t p-4"
        style={{
          borderColor: 'var(--border-color)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 flex-1 text-sm leading-snug" style={{ color: 'var(--text-muted)' }}>
            {currentGen.tagline}
          </p>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftEra(currentGen.slug)}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white"
              style={{ backgroundColor: currentGen.badgeColor }}
            >
              <Paintbrush size={13} aria-hidden="true" />
              <span>Apply {currentGen.shortName} Colors</span>
            </button>

            {onSelectGeneration && (
              <button
                type="button"
                onClick={() => onSelectGeneration(currentGen.slug)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
              >
                <Compass size={13} aria-hidden="true" />
                <span>Inspect</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          {/* Smooth progress indicator */}
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--bg-elevated)' }}
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{ width: `${Math.min(100, progress * 100)}%`, backgroundColor: currentGen.badgeColor }}
            />
          </div>

          {/* Playback + Year Chapter Chips */}
          <div className="flex min-w-0 w-full items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToChapter(chapterIdx - 1)}
              aria-label="Previous generation chapter"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              onClick={() => !prefersReducedMotion && setPlaying((p) => !p)}
              disabled={prefersReducedMotion}
              aria-label={playing ? 'Pause reel' : 'Play reel'}
              title={
                prefersReducedMotion
                  ? 'Animation paused due to Reduced Motion preference'
                  : playing
                  ? 'Pause reel'
                  : 'Play reel'
              }
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white disabled:opacity-50"
              style={{ backgroundColor: currentGen.badgeColor }}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>

            <button
              type="button"
              onClick={() => jumpToChapter(chapterIdx + 1)}
              aria-label="Next generation chapter"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronRight size={16} />
            </button>

            <div className="genos-scroll-strip flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
              {generations.map((g, idx) => {
                const active = idx === chapterIdx;
                return (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    aria-pressed={active}
                    className="min-h-[30px] shrink-0 rounded-md px-2.5 py-1 font-mono text-xs font-bold transition-colors"
                    style={{
                      backgroundColor: active ? g.badgeColor : 'var(--bg-elevated)',
                      color: active ? '#ffffff' : 'var(--text-muted)',
                    }}
                  >
                    {g.startYear}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
