import React from 'react';

/**
 * Clean, calm surface card with strict mobile containment and zero distracting cursor flash.
 */
export default function SpotlightCard({ children, className = '', style = {}, onClick }) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`genos-surface relative min-w-0 w-full max-w-full overflow-hidden ${className}`}
      style={style}
    >
      <div className="h-full min-w-0 w-full">{children}</div>
    </Tag>
  );
}
