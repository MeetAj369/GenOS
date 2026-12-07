import React, { useId } from 'react';
import { useGenOs } from '../context/GenOsContext.jsx';

/**
 * Adaptive GenOS brand mark & lockup modeled on the folded diamond ribbon emblem
 * + divider + geometric "GenOS" wordmark, tuned for both Dark Mode and Light Mode.
 */
export default function GenOsLogo({
  size,
  height = 34,
  variant = 'full',
  tone = 'auto',
}) {
  const { colorMode } = useGenOs();
  const uid = useId().replace(/:/g, '');
  const resolvedMode = tone === 'auto' ? colorMode : tone;
  const isLight = resolvedMode === 'light';

  const ribbonGradId = `genos-ribbon-${uid}`;
  const shadowUpperId = `genos-shadow-up-${uid}`;
  const shadowLowerId = `genos-shadow-dn-${uid}`;
  const osGradId = `genos-os-${uid}`;
  const dividerGradId = `genos-div-${uid}`;

  // Calibrated contrast palettes for Dark Mode vs Light Mode backgrounds
  const ribbonStops = isLight
    ? { start: '#9333ea', mid: '#4f46e5', end: '#0284c7' }
    : { start: '#d946ef', mid: '#6366f1', end: '#38bdf8' };

  const foldShadowUpper = isLight ? '#581c87' : '#4c1d95';
  const foldShadowLower = isLight ? '#3730a3' : '#3b2898';
  const genFill = isLight ? '#0f172a' : '#ffffff';
  const osStops = isLight
    ? { start: '#7e22ce', mid: '#4338ca', end: '#0284c7' }
    : { start: '#a855f7', mid: '#6366f1', end: '#0ea5e9' };
  const dividerColor = isLight ? '#6366f1' : '#818cf8';

  const emblemSize = size || height;

  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 96 96"
        width={emblemSize}
        height={emblemSize}
        className="shrink-0"
        role="img"
        aria-label="GenOS Emblem"
      >
        <defs>
          <linearGradient id={ribbonGradId} x1="8%" y1="18%" x2="90%" y2="85%">
            <stop offset="0%" stopColor={ribbonStops.start} />
            <stop offset="48%" stopColor={ribbonStops.mid} />
            <stop offset="100%" stopColor={ribbonStops.end} />
          </linearGradient>
          <linearGradient id={shadowUpperId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={foldShadowUpper} />
            <stop offset="100%" stopColor={ribbonStops.mid} />
          </linearGradient>
          <linearGradient id={shadowLowerId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={foldShadowLower} />
            <stop offset="100%" stopColor={ribbonStops.mid} />
          </linearGradient>
        </defs>
        <FoldedRibbonEmblem
          ribbonGradId={ribbonGradId}
          shadowUpperId={shadowUpperId}
          shadowLowerId={shadowLowerId}
        />
      </svg>
    );
  }

  const targetHeight = size || height;
  const aspect = 376 / 96;
  const targetWidth = Math.round(targetHeight * aspect);

  return (
    <svg
      viewBox="0 0 376 96"
      width={targetWidth}
      height={targetHeight}
      className="block shrink-0"
      role="img"
      aria-label="GenOS"
    >
      <defs>
        <linearGradient id={ribbonGradId} x1="8%" y1="18%" x2="90%" y2="85%">
          <stop offset="0%" stopColor={ribbonStops.start} />
          <stop offset="50%" stopColor={ribbonStops.mid} />
          <stop offset="100%" stopColor={ribbonStops.end} />
        </linearGradient>
        <linearGradient id={shadowUpperId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={foldShadowUpper} />
          <stop offset="100%" stopColor={ribbonStops.mid} />
        </linearGradient>
        <linearGradient id={shadowLowerId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={foldShadowLower} />
          <stop offset="100%" stopColor={ribbonStops.mid} />
        </linearGradient>
        <linearGradient id={osGradId} x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor={osStops.start} />
          <stop offset="48%" stopColor={osStops.mid} />
          <stop offset="100%" stopColor={osStops.end} />
        </linearGradient>
        <linearGradient id={dividerGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={dividerColor} stopOpacity="0.15" />
          <stop offset="50%" stopColor={dividerColor} stopOpacity="0.9" />
          <stop offset="100%" stopColor={dividerColor} stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* Left Folded Diamond Ribbon Emblem */}
      <FoldedRibbonEmblem
        ribbonGradId={ribbonGradId}
        shadowUpperId={shadowUpperId}
        shadowLowerId={shadowLowerId}
      />

      {/* Thin Vertical Divider */}
      <line
        x1="104"
        y1="20"
        x2="104"
        y2="76"
        stroke={`url(#${dividerGradId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Wide Geometric Wordmark: "Gen" (solid high-contrast ink/white) + "OS" (gradient) */}
      <g transform="translate(120, 0)">
        <g fill={genFill}>
          {/* G */}
          <path d="M13 30 H48 L43.5 36.8 H15.5 C10.8 36.8 8 39.6 8 44.3 V51.7 C8 56.4 10.8 59.2 15.5 59.2 H39.2 V51.6 H26.2 L29.4 45.2 H47 V60.5 C47 64 44.8 66 40.5 66 H13 C5.2 66 0 60.8 0 53 V43 C0 35.2 5.2 30 13 30 Z" />

          {/* e */}
          <path
            fillRule="evenodd"
            d="M67 38 H83.5 C91.2 38 96 42.6 96 50.2 V54.4 H63.6 C64.2 58 66.8 60 71.5 60 H92.5 L89.5 66 H70.2 C61.2 66 56 60.8 56 52 V51.2 C56 43 60.8 38 67 38 Z M63.6 49.2 H88.5 C88 45.4 85.6 43.8 81.4 43.8 H69.8 C65.8 43.8 64 45.6 63.6 49.2 Z"
          />

          {/* n */}
          <path d="M106 38 H113.2 V41.2 C115.8 38.9 119.5 38 124.5 38 H131.5 C139.2 38 144 42.6 144 50.5 V66 H136.4 V51.2 C136.4 46.2 133.8 44.2 128.4 44.2 H120.5 C115.6 44.2 113.6 46.8 113.6 51.6 V66 H106 V38 Z" />
        </g>

        <g fill={`url(#${osGradId})`}>
          {/* O */}
          <path
            fillRule="evenodd"
            d="M167.5 30 H188.5 C197.2 30 202.5 35.2 202.5 43.5 V52.5 C202.5 60.8 197.2 66 188.5 66 H167.5 C158.8 66 153.5 60.8 153.5 52.5 V43.5 C153.5 35.2 158.8 30 167.5 30 Z M168.5 36.8 C163.8 36.8 161.2 39.4 161.2 44.2 V51.8 C161.2 56.6 163.8 59.2 168.5 59.2 H187.5 C192.2 59.2 194.8 56.6 194.8 51.8 V44.2 C194.8 39.4 192.2 36.8 187.5 36.8 H168.5 Z"
          />

          {/* S */}
          <path d="M223 30 H255 L251 36.6 H223.8 C219.8 36.6 217.8 38 217.8 40.4 C217.8 43 219.8 44.4 224.2 44.4 H240.5 C249.6 44.4 254.5 48.6 254.5 55.2 C254.5 62.2 249.4 66 240.2 66 H209 L212.8 59.4 H239.4 C244.4 59.4 246.5 58 246.5 55.3 C246.5 52.6 244.4 51.2 239.6 51.2 H223.8 C214.8 51.2 210 47.1 210 40.6 C210 34 214.8 30 223 30 Z" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Interlocking 3D folded-diamond ribbon mark (G outer contour + S negative channel).
 * Non-overlapping exact 45-degree + horizontal ribbon geometry on 96x96 viewBox.
 */
function FoldedRibbonEmblem({ ribbonGradId, shadowUpperId, shadowLowerId }) {
  return (
    <g>
      {/* Top-right folded under-shadow triangle */}
      <path
        d="M52 24 L69 32 L38 32 L30 40 Z"
        fill={`url(#${shadowUpperId})`}
      />

      {/* Bottom-left tucked under-shadow crease */}
      <path
        d="M20 59 L35 59 L46 70 L32 71 Z"
        fill={`url(#${shadowLowerId})`}
      />

      {/* Upper-Left Folded Ribbon (Top apex -> NW wall -> horizontal mid-left bar) */}
      <path
        d="M71 32 L54.5 15.5 Q 50 11 45.5 15.5 L15 46 Q 10.5 50.5 15 55 Q 16.5 57 20 57 H30 L40 47 H29 L50 26 L56 32 Z"
        fill={`url(#${ribbonGradId})`}
      />

      {/* Lower-Right Interlocking Ribbon (Mid-right arm -> Right apex -> SE wall -> Bottom apex -> SW tuck) */}
      <path
        d="M55 39 H82 C87.5 39 89.5 45 85 50 L54.5 84.5 Q 50 89 45.5 84.5 L20 59 H35 L50 74 L75 49 H45 Z"
        fill={`url(#${ribbonGradId})`}
      />
    </g>
  );
}
