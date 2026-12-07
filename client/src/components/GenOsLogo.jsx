import React from 'react';
import { useGenOs } from '../context/GenOsContext.jsx';

/**
 * Displays the authentic GenOS brand lockup or folded-ribbon emblem,
 * automatically fetching the matching Light or Dark asset per theme mode.
 */
export default function GenOsLogo({
  size,
  height = 32,
  variant = 'full',
  tone = 'auto',
}) {
  const { colorMode } = useGenOs();
  const resolvedMode = tone === 'auto' ? colorMode : tone;
  const isLight = resolvedMode === 'light';
  const base = import.meta.env.BASE_URL || './';

  if (variant === 'mark') {
    const markSize = size || height;
    return (
      <img
        src={`${base}logo-mark.webp`}
        alt="GenOS Emblem"
        width={markSize}
        height={markSize}
        decoding="async"
        className="block shrink-0 select-none object-contain"
        style={{ width: markSize, height: markSize }}
      />
    );
  }

  const targetHeight = size || height;
  const targetWidth = Math.round(targetHeight * (560 / 128));
  const src = isLight ? `${base}logo-light.webp` : `${base}logo-dark.webp`;

  return (
    <img
      src={src}
      alt="GenOS"
      width={targetWidth}
      height={targetHeight}
      decoding="async"
      fetchPriority="high"
      className="block h-[26px] w-auto shrink-0 select-none object-contain sm:h-[31px]"
    />
  );
}
