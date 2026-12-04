import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Paintbrush, Film, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

const CHAPTER_SECONDS = 4.2;

export default function ChronoCinema({ onSelectGeneration }) {
  const { generations, shiftEra, colorMode } = useGenOs();
  const canvasRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(6); // Gen Z (Present)
  const [progress, setProgress] = useState(0);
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

    const stars = Array.from({ length: 28 }, (_, i) => ({
      xNorm: ((i * 73) % 100) / 100,
      yNorm: ((i * 41) % 100) / 100,
      speed: 0.015 + (i % 4) * 0.008,
      r: 1.2 + (i % 3) * 0.7,
    }));

    const render = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now * 0.001;

      if (playing) {
        elapsedRef.current = (elapsedRef.current + dt) % totalDuration;
        const idx = Math.floor(elapsedRef.current / CHAPTER_SECONDS) % totalChapters;
        setChapterIdx((prev) => (prev !== idx ? idx : prev));
        const quantized = Math.round((elapsedRef.current / totalDuration) * 120) / 120;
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

      // Calm, controlled backdrop
      const bg = ctx.createLinearGradient(0, 0, w, h);
      if (isLight) {
        bg.addColorStop(0, '#eef2f9');
        bg.addColorStop(1, '#e1e8f5');
      } else {
        bg.addColorStop(0, '#0a0f1a');
        bg.addColorStop(1, '#121a2b');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w < 520 ? w * 0.56 : w * 0.66;
      const cy = h * 0.46;
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.5);
      glow.addColorStop(0, `${accent}36`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Gentle ambient field
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const px = ((s.xNorm + t * s.speed) % 1) * w;
        const py = s.yNorm * h;
        ctx.fillStyle = `${accent}${isLight ? '55' : '77'}`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Controlled era motif
      ctx.save();
      const baseR = Math.min(w, h) * 0.25;

      if (rank <= 4) {
        // Historical (1883-1964): calm concentric archival rings
        for (let r = 1; r <= 3; r++) {
          ctx.strokeStyle = `${accent}${r === 1 ? '88' : '44'}`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(cx, cy, baseR * (0.45 + r * 0.28) + Math.sin(t + r) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (rank <= 8) {
        // Living Era (1965-2024): smooth waveform curves
        for (let wave = 0; wave < 3; wave++) {
          ctx.beginPath();
          ctx.strokeStyle = `${accent}${wave === 0 ? 'cc' : '55'}`;
          ctx.lineWidth = wave === 0 ? 2.2 : 1.2;
          for (let x = 0; x <= w; x += 14) {
            const y =
              cy +
              Math.sin(x * 0.014 + t * (1.4 + wave * 0.3) + wave) * (baseR * 0.36);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        // Future Horizon (2025-2069): rotating wireframe sphere
        ctx.strokeStyle = `${accent}aa`;
        ctx.lineWidth = 1.4;
        const sr = baseR * 0.85;
        ctx.beginPath();
        ctx.arc(cx, cy, sr, 0, Math.PI * 2);
        ctx.stroke();
        for (let lon = 0; lon < 3; lon++) {
          const rx = Math.abs(Math.cos(t * 0.65 + (lon * Math.PI) / 3)) * sr;
          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.max(2, rx), sr, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Subtle year stamp
      if (active) {
        const interpYear = Math.round(active.startYear + (active.endYear - active.startYear) * localPhase);
        ctx.save();
        ctx.font = `700 ${Math.min(68, Math.max(38, w * 0.1))}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = isLight ? 'rgba(15,23,42,0.09)' : 'rgba(255,255,255,0.09)';
        ctx.textAlign = 'right';
        ctx.fillText(String(interpYear), w - 18, Math.max(48, h * 0.24));
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [generations, playing, totalChapters, totalDuration, colorMode]);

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
      <div className="relative aspect-[16/10] w-full min-w-0 sm:aspect-[16/9] lg:flex-1 lg:min-h-[240px]">
        <canvas ref={canvasRef} className="block h-full w-full" />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              colorMode === 'light'
                ? 'linear-gradient(180deg, rgba(246,248,251,0.08) 0%, rgba(246,248,251,0.72) 100%)'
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
            <span>{epochLabel}</span>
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

      {/* Theater Deck */}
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
              <span>Wear {currentGen.shortName}</span>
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
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause reel' : 'Play reel'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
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
