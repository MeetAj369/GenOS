import React from 'react';
import {
  Feather,
  Award,
  Radio,
  Tv,
  Disc,
  Laptop,
  Headphones,
  Tablet,
  Bot,
  Glasses,
  Globe,
  Sparkles,
} from 'lucide-react';

const ICON_MAP = {
  lost: Feather,
  greatest: Award,
  silent: Radio,
  boomers: Tv,
  genx: Disc,
  millennials: Laptop,
  genz: Headphones,
  alpha: Tablet,
  beta: Bot,
  gamma: Glasses,
  delta: Globe,
};

export default function EraAvatar({ slug, color = 'var(--accent)', size = 'md' }) {
  const Icon = ICON_MAP[slug] || Sparkles;
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const iconSize = size === 'sm' ? 15 : size === 'lg' ? 22 : 18;

  return (
    <div
      className={`${dims} inline-flex shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-sm`}
      style={{
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
      }}
    >
      <Icon size={iconSize} />
    </div>
  );
}
