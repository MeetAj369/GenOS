import React from 'react';
import { useGenOs } from '../context/GenOsContext.jsx';

/**
 * Clean, controlled GenOS temporal mark — subtle era-reactive gradient without frenetic spinning.
 */
export default function GenOsLogo({ size = 38 }) {
  const { activeGeneration, activeTheme } = useGenOs();
  const primary = activeGeneration?.badgeColor || activeTheme.accent || '#6f85ff';
  const secondary = activeTheme.accentSecondary || '#9f7aea';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        aria-label="GenOS Logo"
      >
        <defs>
          <linearGradient id="genosGradMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
        </defs>

        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="url(#genosGradMain)"
          strokeWidth="2"
          strokeDasharray="118 22"
          strokeLinecap="round"
        />
        <circle
          cx="32"
          cy="32"
          r="20"
          fill="var(--bg-surface)"
          stroke="var(--border-color)"
          strokeWidth="1.5"
        />
        <path
          d="M25.5 24.5 C29 21, 35 21, 38.5 24.5 C40.5 26.5, 39 29.5, 32 32 C25 34.5, 23.5 37.5, 25.5 39.5 C29 43, 35 43, 38.5 39.5 L38.5 34 L33 34"
          fill="none"
          stroke="url(#genosGradMain)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="52" cy="14" r="3" fill={primary} />
      </svg>
    </div>
  );
}
