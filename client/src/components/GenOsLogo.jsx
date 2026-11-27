import React from 'react';
import { useGenOs } from '../context/GenOsContext.jsx';

/**
 * Dynamic, era-reactive animated SVG emblem for GenOS:
 * Rotating temporal rings + DNA-hourglass nexus + live era pulse dot.
 */
export default function GenOsLogo({ size = 40 }) {
  const { activeGeneration, activeTheme } = useGenOs();
  const primary = activeGeneration?.badgeColor || activeTheme.accent || '#7c8cff';
  const secondary = activeTheme.accentSecondary || '#c084fc';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="overflow-visible"
        aria-label="GenOS Logo"
      >
        <defs>
          <linearGradient id="genosGradMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
          <radialGradient id="genosGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.38" />
            <stop offset="100%" stopColor={primary} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient era aura */}
        <circle cx="32" cy="32" r="30" fill="url(#genosGlow)" className="animate-pulse-soft" />

        {/* Outer rotating chrono-orbit ring */}
        <g className="animate-spin-slow">
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="url(#genosGradMain)"
            strokeWidth="2"
            strokeDasharray="46 18 12 18"
            strokeLinecap="round"
          />
          <circle cx="58" cy="32" r="3.2" fill={primary} />
        </g>

        {/* Counter-rotating inner time tick ring */}
        <g className="animate-spin-reverse">
          <circle
            cx="32"
            cy="32"
            r="19.5"
            fill="none"
            stroke={secondary}
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeDasharray="4 6"
          />
          <circle cx="12.5" cy="32" r="2.2" fill={secondary} />
        </g>

        {/* Inner dark/light shield */}
        <circle
          cx="32"
          cy="32"
          r="15"
          fill="var(--bg-surface)"
          stroke="url(#genosGradMain)"
          strokeWidth="1.8"
        />

        {/* Intertwined Chrono-DNA Infinity / Hourglass G mark */}
        <path
          d="M25.5 24.5 C29 21, 35 21, 38.5 24.5 C40.5 26.5, 39 29.5, 32 32 C25 34.5, 23.5 37.5, 25.5 39.5 C29 43, 35 43, 38.5 39.5 L38.5 34 L33 34"
          fill="none"
          stroke="url(#genosGradMain)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Core temporal node */}
        <circle cx="32" cy="32" r="2.4" fill={primary} />
      </svg>
    </div>
  );
}
