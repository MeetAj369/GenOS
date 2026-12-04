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
} from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

const CHAPTER_SECONDS = 4.0;

export default function ChronoCinema({ onSelectGeneration }) {
  const { generations, shiftEra, colorMode } = useGenOs();
  const canvasRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Autoplay is OFF by default so colors/scenes never shift unexpectedly while reading
  const [playing, setPlaying] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(6); // Start focused on Gen Z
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
      osc.frequency.setValueAtTime(220 + rank * 28, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    } catch {
      // ignore blocked audio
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
      speed: 0.025 + (i % 5) * 0.012,
      r: 1.3 + (i % 3) * 0.9,
    }));

    const drawFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const activeMotion = playing && !prefersReducedMotion;
      const t = activeMotion ? now * 0.001 : 2.4;

      if (activeMotion) {
        elapsedRef.current = (elapsedRef.current + dt) % totalDuration;
        const idx = Math.floor(elapsedRef.current / CHAPTER_SECONDS) % totalChapters;
        setChapterIdx((prev) => (prev !== idx ? idx : prev));
        const quantized = Math.round((elapsedRef.current / totalDuration) * 140) / 140;
        setProgress((prev) => (prev !== quantized ? quantized : prev));
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w > 0 && h > 0 && (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr))) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const active = generations[Math.floor(elapsedRef.current / CHAPTER_SECONDS) % totalChapters];
      const accent = active?.badgeColor || '#6f85ff';
      const rank = active?.rank || 7;
      const localPhase = (elapsedRef.current % CHAPTER_SECONDS) / CHAPTER_SECONDS;
      const isLight = colorMode === 'light';

      // Rich high-contrast stage backdrop
      const bg = ctx.createLinearGradient(0, 0, w, h);
      if (isLight) {
        bg.addColorStop(0, '#eef2ff');
        bg.addColorStop(1, '#dce6f7');
      } else {
        bg.addColorStop(0, '#070b15');
        bg.addColorStop(1, '#11192c');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w < 520 ? w * 0.56 : w * 0.66;
      const cy = h * 0.48;
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.56);
      glow.addColorStop(0, `${accent}50`);
      glow.addColorStop(0.5, `${accent}1a`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Particle field
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const px = ((s.xNorm + t * s.speed * (0.4 + rank * 0.08)) % 1) * w;
        const py = s.yNorm * h;
        ctx.fillStyle = `${accent}${isLight ? '77' : 'aa'}`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rich Era-Specific Centerpiece Motion Artwork
      ctx.save();
      const baseR = Math.min(w, h) * 0.28;

      if (rank <= 3) {
        // 1883-1945: Vintage film reel gears + expanding broadcast rings
        for (let ring = 1; ring <= 4; ring++) {
          const pulse = ((t * 0.5 + ring * 0.25) % 1) * baseR * 1.65;
          ctx.strokeStyle = `${accent}${Math.round((1 - pulse / (baseR * 1.65)) * 165)
            .toString(16)
            .padStart(2, '0')}`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, pulse + 12, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.65);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * baseR * 0.36, Math.sin(a) * baseR * 0.36, baseR * 0.14, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (rank <= 5) {
        // 1946-1980: Audio equalizer spectrum + spinning vinyl groove
        const bars = 18;
        const span = Math.min(w * 0.58, 270);
        const startX = cx - span / 2;
        const barW = span / bars - 4;
        for (let b = 0; b < bars; b++) {
          const amp = (0.28 + 0.68 * Math.abs(Math.sin(t * 3.2 + b * 0.55))) * baseR * 1.15;
          ctx.fillStyle = `${accent}${b % 2 === 0 ? 'cc' : '88'}`;
          ctx.fillRect(startX + b * (barW + 4), cy + baseR * 0.5 - amp, barW, amp);
        }
        ctx.strokeStyle = `${accent}66`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy - baseR * 0.15, baseR * 0.9, t, t + Math.PI * 1.4);
        ctx.stroke();
      } else if (rank <= 8) {
        // 1981-2024: Multi-layered aurora wave ribbons + orbiting nodes
        for (let wave = 0; wave < 4; wave++) {
          ctx.beginPath();
          ctx.strokeStyle = `${accent}${wave === 0 ? 'dd' : '66'}`;
          ctx.lineWidth = wave === 0 ? 2.5 : 1.4;
          for (let x = 0; x <= w; x += 12) {
            const y =
              cy +
              Math.sin(x * 0.015 + t * (2.0 + wave * 0.35) + wave) * (baseR * 0.42) +
              Math.cos(x * 0.008 - t * 1.3) * (baseR * 0.22);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let n = 0; n < 3; n++) {
          const ang = t * 1.05 + (n * Math.PI * 2) / 3;
          const nx = cx + Math.cos(ang) * baseR * 0.92;
          const ny = cy + Math.sin(ang) * baseR * 0.52;
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(nx, ny, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // 2025-2069: 3D wireframe holographic globe + horizon grid
        const horizon = h * 0.64;
        ctx.strokeStyle = `${accent}3a`;
        ctx.lineWidth = 1;
        for (let i = -6; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + i * 24, horizon);
          ctx.lineTo(w * 0.5 + i * 96, h);
          ctx.stroke();
        }
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.6;
        const sr = baseR * 0.88;
        ctx.beginPath();
        ctx.arc(cx, cy - 8, sr, 0, Math.PI * 2);
        ctx.stroke();
        for (let lon = 0; lon < 4; lon++) {
          const rx = Math.abs(Math.cos(t * 0.8 + (lon * Math.PI) / 4)) * sr;
          ctx.beginPath();
          ctx.ellipse(cx, cy - 8, Math.max(2, rx), sr, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let lat = -1; lat <= 1; lat++) {
          const ly = cy - 8 + lat * sr * 0.44;
          const lw = Math.sqrt(Math.max(0, sr * sr - (lat * sr * 0.44) ** 2));
          ctx.beginPath();
          ctx.ellipse(cx, ly, lw, lw * 0.2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Subtle year stamp
      if (active) {
        const interpYear = Math.round(active.startYear + (active.endYear - active.startYear) * localPhase);
        ctx.save();
        ctx.font = `800 ${Math.min(72, Math.max(40, w * 0.11))}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = isLight ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.1)';
        ctx.textAlign = 'right';
        ctx.fillText(String(interpYear), w - 18, Math.max(50, h * 0.24));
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
    currentGen.rank <= 4 ? 'Past · Historical' : currentGen.rank <= 8 ? 'Present · Living' : 'Future · Projected';

  return (
    <div className="genos-surface flex h-full min-w-0 w-full max-w-full flex-col overflow-hidden">
      {/* Visual Stage */}
      <div className="relative aspect-[16/10] w-full min-w-0 sm:aspect-[16/9] lg:flex-1 lg:min-h-[250px]">
        <canvas ref={canvasRef} className="block h-full w-full" />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              colorMode === 'light'
                ? 'linear-gradient(180deg, rgba(246,248,251,0.08) 0%, rgba(246,248,251,0.74) 100%)'
                : 'linear-gradient(180deg, rgba(11,15,23,0.12) 0%, rgba(11,15,23,0.78) 100%)',
          }}
        />

        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
            }}
          >
            <Film size={13} style={{ color: currentGen.badgeColor }} />
            <span>Time Reel · {epochLabel}</span>
          </div>

          <button
            onClick={() => setSoundOn((s) => !s)}
            aria-label={soundOn ? 'Mute ambient tone' : 'Enable ambient tone'}
            className="flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
            }}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>

        {/* Center Play Trigger when Paused */}
        {!playing && !prefersReducedMotion && (
          <button
            onClick={() => setPlaying(true)}
            aria-label="Play Time Reel"
            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-md transition-transform hover:scale-105"
            style={{
              backgroundColor: currentGen.badgeColor,
              borderColor: 'rgba(255,255,255,0.35)',
            }}
          >
            <Play size={14} fill="currentColor" />
            <span>Play Time Reel</span>
          </button>
        )}

        <div className="absolute bottom-3.5 left-4 right-4">
          <span
            className="inline-block rounded-md px-2.5 py-0.5 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: currentGen.badgeColor }}
          >
            {currentGen.startYear}–{currentGen.endYear} · #{currentGen.rank} of 11
          </span>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight sm:text-2xl">
            {currentGen.name}
          </h2>
        </div>
      </div>

      {/* Theater Control Deck */}
      <div
        className="border-t p-4 space-y-3"
        style={{
          borderColor: 'var(--border-color)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-snug" style={{ color: 'var(--text-muted)' }}>
            {currentGen.tagline}
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => shiftEra(currentGen.slug)}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white sm:flex-initial"
              style={{ backgroundColor: currentGen.badgeColor }}
            >
              <Paintbrush size={13} />
              <span>Apply {currentGen.shortName} Colors</span>
            </button>

            {onSelectGeneration && (
              <button
                onClick={() => onSelectGeneration(currentGen.slug)}
                className="min-h-[38px] rounded-xl border px-3.5 py-2 text-xs font-semibold"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                Inspect
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{ width: `${Math.min(100, progress * 100)}%`, backgroundColor: currentGen.badgeColor }}
            />
          </div>

          <div className="flex min-w-0 w-full items-center gap-2">
            <button
              onClick={() => jumpToChapter(chapterIdx - 1)}
              aria-label="Previous era"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <ChevronLeft size={16} />
            </button>

            <button
              onClick={() => !prefersReducedMotion && setPlaying((p) => !p)}
              disabled={prefersReducedMotion}
              aria-label={playing ? 'Pause reel' : 'Play reel'}
              title={prefersReducedMotion ? 'Animation paused due to Reduced Motion preference' : playing ? 'Pause reel' : 'Play reel'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white disabled:opacity-50"
              style={{ backgroundColor: currentGen.badgeColor }}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>

            <button
              onClick={() => jumpToChapter(chapterIdx + 1)}
              aria-label="Next era"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <ChevronRight size={16} />
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
              {generations.map((g, idx) => {
                const active = idx === chapterIdx;
                return (
                  <button
                    key={g.slug}
                    onClick={() => jumpToChapter(idx)}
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
