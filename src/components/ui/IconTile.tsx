import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { iconTileClass, iconTileTones, type Tone } from './system';

export interface IconTileProps {
  /**
   * The icon as one or more SVG path `d` strings on a 24-unit grid (Heroicons outline),
   * drawn at 20px with a 1.5 stroke. Or pass your own <svg> as children instead.
   */
  path?: string | readonly string[];
  /** A custom icon; it is sized to 20px. Ignored when `path` is given. */
  children?: ReactNode;
  /** 'paper' (default): zinc. 'night': white/60. */
  tone?: Tone;
  className?: string;
}

/** The one icon tile: 40px, rounded-xl, a hairline border, a 20px icon at 1.5 stroke. Decorative. */
export function IconTile({ path, children, tone = 'paper', className }: IconTileProps) {
  const paths = typeof path === 'string' ? [path] : path;
  return (
    <span aria-hidden="true" className={cn(iconTileClass, iconTileTones[tone], '[&_svg]:size-5', className)}>
      {paths ? (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} focusable="false">
          {paths.map((d) => (
            <path key={d} strokeLinecap="round" strokeLinejoin="round" d={d} />
          ))}
        </svg>
      ) : (
        children
      )}
    </span>
  );
}
