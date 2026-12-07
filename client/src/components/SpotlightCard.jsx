import React, { useRef } from 'react';

/**
 * Refined elevation card with top accent hairline and subtle cursor spotlight glow
 * (automatically disabled when prefers-reduced-motion is active).
 */
export default function SpotlightCard({
  children,
  className = '',
  style = {},
  accentColor,
  onClick,
}) {
  const cardRef = useRef(null);
  const Tag = onClick ? 'button' : 'div';

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <Tag
      ref={cardRef}
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      className={`genos-surface genos-spotlight relative min-w-0 w-full max-w-full overflow-hidden ${
        onClick ? 'genos-card-interactive text-left' : ''
      } ${className}`}
      style={{
        ...(accentColor ? { '--card-accent': accentColor } : {}),
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-80"
        style={{
          background: accentColor
            ? `linear-gradient(90deg, transparent, ${accentColor}, transparent)`
            : 'linear-gradient(90deg, transparent, var(--accent), var(--accent-secondary), transparent)',
        }}
      />
      <div className="relative z-10 h-full min-w-0 w-full">{children}</div>
    </Tag>
  );
}
