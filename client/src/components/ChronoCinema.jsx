import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Paintbrush, Film } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

const CHAPTER_SECONDS = 3.6;

export default function ChronoCinema({ onSelectGeneration }) {
  const { generations, shiftEra, colorMode } = useGenOs();
  const canvasRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(6); // Start at Gen Z / modern inflection, then loop
  const [progress, setProgress] = useState(0); // 0..1 within full reel
  const elapsedRef = useRef(6 * CHAPTER_SECONDS);
  const audioCtxRef = useRef(null);
  const lastSoundChapterRef = useRef(-1);

  const totalChapters = generations.length || 11;
  const totalDuration = totalChapters * CHAPTER_SECONDS;
  const currentGen = generations[chapterIdx] || generations[0];

  const playSubtleChime = (rank) => {
    if (!soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = rank >= 9 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(220 + rank * 32, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.04);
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
    if (soundOn && chapterIdx !== lastSoundChapterRef.current) {
      lastSoundChapterRef.current = chapterIdx;
      playSubtleChime(chapterIdx + 1);
    }
  }, [chapterIdx, soundOn]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || generations.length === 0) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let lastTs = performance.now();

    const particles = Array.from({ length: 58 }, (_, i) => ({
      x: (i * 97) % 1000,
      y: (i * 53) % 520,
      vx: 0.35 + (i % 5) * 0.22,
      vy: ((i % 3) - 1) * 0.18,
      r: 1.5 + (i % 4) * 0.9,
    }));

    const render = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (playing) {
        elapsedRef.current = (elapsedRef.current + dt) % totalDuration;
        const idx = Math.floor(elapsedRef.current / CHAPTER_SECONDS) % totalChapters;
        setChapterIdx((prev) => (prev !== idx ? idx : prev));
        const quantized = Math.round((elapsedRef.current / totalDuration) * 160) / 160;
        setProgress((prev) => (prev !== quantized ? quantized : prev));
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const active = generations[Math.floor(elapsedRef.current / CHAPTER_SECONDS) % totalChapters];
      const accent = active?.badgeColor || '#7c8cff';
      const localPhase = (elapsedRef.current % CHAPTER_SECONDS) / CHAPTER_SECONDS;
      const isLight = colorMode === 'light';

      // Cinematic gradient backdrop
      const grad = ctx.createLinearGradient(0, 0, w, h);
      if (isLight) {
        grad.addColorStop(0, '#eef2ff');
        grad.addColorStop(1, '#e2e8f0');
      } else {
        grad.addColorStop(0, '#070b14');
        grad.addColorStop(1, '#111827');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Glowing radial era spotlight
      const rad = ctx.createRadialGradient(w * 0.72, h * 0.38, 12, w * 0.72, h * 0.38, Math.max(w, h) * 0.65);
      rad.addColorStop(0, `${accent}44`);
      rad.addColorStop(0.55, `${accent}14`);
      rad.addColorStop(1, 'transparent');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Perspective / waveform lines changing style per era rank
      ctx.save();
      ctx.strokeStyle = `${accent}${isLight ? '38' : '45'}`;
      ctx.lineWidth = 1.2;
      const rank = active?.rank || 7;

      if (rank <= 4) {
        // Analog broadcast / radio concentric waves
        for (let r = 28; r < Math.max(w, h) * 0.55; r += 34) {
          ctx.beginPath();
          ctx.arc(w * 0.74, h * 0.45, r + Math.sin(now * 0.002 + r) * 6, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (rank <= 8) {
        // Digital synthesizer / network sine ribbons
        for (let line = 0; line < 5; line++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 18) {
            const y =
              h * 0.52 +
              Math.sin(x * 0.012 + now * 0.0024 + line * 0.7) * (22 + line * 9);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        // Future Beta/Gamma/Delta holographic perspective grid + orbital rings
        const horizon = h * 0.56;
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + i * 28, horizon);
          ctx.lineTo(w * 0.5 + i * 115, h);
          ctx.stroke();
        }
        for (let j = 0; j < 5; j++) {
          const y = horizon + Math.pow(((j + ((now * 0.0008) % 1)) / 5), 1.8) * (h - horizon);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Animated particles & connections
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x = (p.x + p.vx * (0.7 + rank * 0.14)) % w;
        p.y = (p.y + p.vy + h) % h;

        ctx.fillStyle = `${accent}${isLight ? '88' : 'bb'}`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 90) {
            ctx.strokeStyle = `${accent}${isLight ? '20' : '26'}`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Live Ticking Year Watermark inside Cinema
      if (active) {
        const interpYear = Math.round(
          active.startYear + (active.endYear - active.startYear) * localPhase
        );
        ctx.save();
        ctx.font = `800 ${Math.min(108, Math.max(58, w * 0.14))}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
        ctx.textAlign = 'right';
        ctx.fillText(String(interpYear), w - 26, h * 0.42);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [generations, playing, totalChapters, totalDuration, colorMode]);

  const jumpToChapter = (idx) => {
    elapsedRef.current = idx * CHAPTER_SECONDS + 0.05;
    setChapterIdx(idx);
    setProgress(elapsedRef.current / totalDuration);
  };

  if (!currentGen) return null;

  return (
    <div className="genos-surface relative overflow-hidden">
      {/* 16:9 / Responsive Canvas Stage */}
      <div className="relative h-[300px] w-full sm:h-[340px]">
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Subtle Dark Gradient Scrim for Guaranteed Text Readability */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              colorMode === 'light'
                ? 'linear-gradient(90deg, rgba(248,250,252,0.92) 0%, rgba(248,250,252,0.58) 55%, rgba(248,250,252,0.12) 100%)'
                : 'linear-gradient(90deg, rgba(9,13,22,0.9) 0%, rgba(9,13,22,0.55) 55%, rgba(9,13,22,0.18) 100%)',
          }}
        />

        {/* Top Bar inside Reel */}
        <div className="absolute left-5 right-5 top-4 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 75%, transparent)',
            }}
          >
            <Film size={12} style={{ color: currentGen.badgeColor }} />
            <span>CHRONO-REEL · 1883 → 2069</span>
            <span className="h-1.5 w-1.5 rounded-full animate-ping" style={{ backgroundColor: currentGen.badgeColor }} />
          </div>

          <button
            onClick={() => setSoundOn((s) => !s)}
            title={soundOn ? 'Mute ambient pulse' : 'Enable subtle chime'}
            className="rounded-full border p-2 backdrop-blur-md transition-opacity hover:opacity-85"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 75%, transparent)',
            }}
          >
            {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
        </div>

        {/* Animated Foreground Caption */}
        <div className="absolute bottom-16 left-5 right-5 max-w-lg sm:left-7">
          <span
            className="inline-block rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: currentGen.badgeColor }}
          >
            Chapter {currentGen.rank}/11 · {currentGen.startYear}–{currentGen.endYear}
          </span>

          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {currentGen.name}
          </h2>
          <p className="mt-1 text-sm leading-snug" style={{ color: 'var(--text-muted)' }}>
            {currentGen.tagline}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={() => shiftEra(currentGen.slug)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.03]"
              style={{ backgroundColor: currentGen.badgeColor }}
            >
              <Paintbrush size={13} />
              <span>Switch UI to {currentGen.shortName}</span>
            </button>

            {onSelectGeneration && (
              <button
                onClick={() => onSelectGeneration(currentGen.slug)}
                className="rounded-xl border px-3 py-1.5 text-xs font-semibold backdrop-blur-md"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'color-mix(in srgb, var(--bg-surface) 78%, transparent)',
                }}
              >
                Inspect Era
              </button>
            )}
          </div>
        </div>

        {/* Bottom Cinema Transport Controls */}
        <div
          className="absolute bottom-0 left-0 right-0 flex items-center gap-3 border-t px-4 py-2.5 backdrop-blur-md"
          style={{
            borderColor: 'var(--border-color)',
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 82%, transparent)',
          }}
        >
          <button
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause Chrono-Reel' : 'Play Chrono-Reel'}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: currentGen.badgeColor }}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>

          {/* 11-Chapter Interactive Scrubber */}
          <div className="flex flex-1 items-center gap-1">
            {generations.map((g, idx) => {
              const isCurrent = idx === chapterIdx;
              const isPast = idx < chapterIdx;
              return (
                <button
                  key={g.slug}
                  onClick={() => jumpToChapter(idx)}
                  title={`${g.name} (${g.startYear}–${g.endYear})`}
                  className="group relative h-2 flex-1 overflow-hidden rounded-full transition-all hover:h-2.5"
                  style={{ backgroundColor: 'var(--border-color)' }}
                >
                  <span
                    className="block h-full transition-all"
                    style={{
                      width: isPast ? '100%' : isCurrent ? `${((progress * totalChapters) % 1) * 100}%` : '0%',
                      backgroundColor: g.badgeColor,
                    }}
                  />
                </button>
              );
            })}
          </div>

          <span className="hidden font-mono text-[11px] font-semibold sm:inline" style={{ color: 'var(--text-muted)' }}>
            {currentGen.startYear}–{currentGen.endYear}
          </span>
        </div>
      </div>
    </div>
  );
}
