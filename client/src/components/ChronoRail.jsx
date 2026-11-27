import React from 'react';
import { Clock, RotateCcw } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

export default function ChronoRail() {
  const { generations, activeEraSlug, shiftEra } = useGenOs();

  return (
    <div
      className="border-b"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6">
        <div
          className="flex shrink-0 items-center gap-1.5 pr-2 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          <Clock size={13} style={{ color: 'var(--accent)' }} />
          <span>ChronoShift UI:</span>
        </div>

        <button
          onClick={() => shiftEra('default')}
          className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all"
          style={{
            borderColor: activeEraSlug === 'default' ? 'var(--accent)' : 'var(--border-color)',
            backgroundColor: activeEraSlug === 'default' ? 'var(--accent)' : 'var(--bg-surface)',
            color: activeEraSlug === 'default' ? '#ffffff' : 'var(--text-primary)',
          }}
        >
          <RotateCcw size={11} />
          <span>Studio</span>
        </button>

        {generations.map((gen) => {
          const isActive = activeEraSlug === gen.slug;
          return (
            <button
              key={gen.slug}
              onClick={() => shiftEra(gen.slug)}
              title={`Morph entire UI into ${gen.name} (${gen.startYear}–${gen.endYear}): ${gen.uiTheme?.label}`}
              className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all hover:scale-[1.02]"
              style={{
                borderColor: isActive ? gen.badgeColor : 'var(--border-color)',
                backgroundColor: isActive ? gen.badgeColor : 'var(--bg-surface)',
                color: isActive ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: isActive ? '#ffffff' : gen.badgeColor }}
              />
              <span>{gen.shortName}</span>
              <span className="opacity-70 text-[10px]">{gen.startYear}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
