import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

export default function ChronoRail() {
  const { generations, activeEraSlug, shiftEra } = useGenOs();

  return (
    <div
      className="border-b transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 72%, var(--bg-canvas))',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
        <div
          className="flex shrink-0 items-center gap-1.5 pr-2 text-[11px] font-semibold"
          style={{ color: 'var(--text-muted)' }}
        >
          <Sparkles size={12} style={{ color: 'var(--accent)' }} />
          <span>Era Vibe:</span>
        </div>

        <button
          onClick={() => shiftEra('default')}
          className="flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all"
          style={{
            borderColor: activeEraSlug === 'default' ? 'var(--accent)' : 'var(--border-color)',
            backgroundColor: activeEraSlug === 'default' ? 'var(--accent)' : 'var(--bg-surface)',
            color: activeEraSlug === 'default' ? '#ffffff' : 'var(--text-primary)',
          }}
        >
          <RotateCcw size={10} />
          <span>Studio</span>
        </button>

        {generations.map((gen) => {
          const isActive = activeEraSlug === gen.slug;
          return (
            <button
              key={gen.slug}
              onClick={() => shiftEra(gen.slug)}
              title={`Preview ${gen.name} (${gen.startYear}–${gen.endYear}) theme`}
              className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all hover:scale-[1.03]"
              style={{
                borderColor: isActive ? gen.badgeColor : 'var(--border-color)',
                backgroundColor: isActive ? gen.badgeColor : 'var(--bg-surface)',
                color: isActive ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: isActive ? '#ffffff' : gen.badgeColor }}
              />
              <span>{gen.shortName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
