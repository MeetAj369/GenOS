import React, { useRef, useState } from 'react';

/**
 * 2026 Bento Spotlight Card: tracks cursor coordinates smoothly via CSS variables
 * to render a subtle border/ambient spotlight glow without distracting text.
 */
export default function SpotlightCard({ children, className = '', style = {}, onClick, accent }) {
  const ref = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  const glowColor = accent || 'var(--accent)';
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      ref={ref}
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords((c) => ({ ...c, active: false }))}
      className={`genos-surface relative overflow-hidden ${className}`}
      style={style}
    >
      {/* Dynamic radial cursor spotlight */}
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${coords.x}px ${coords.y}px, color-mix(in srgb, ${glowColor} 15%, transparent), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </Tag>
  );
}
