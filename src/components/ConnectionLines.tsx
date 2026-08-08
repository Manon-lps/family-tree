import { motion } from 'framer-motion';
import type { ConnectorSegment } from '../lib/layoutFamilyTree';

interface Props {
  connectors: ConnectorSegment[];
  width: number;
  height: number;
}

/**
 * Hand-drawn SVG overlay for the parent/child/spouse elbow lines, positioned
 * in the same pixel space as the family node cards.
 */
export default function ConnectionLines({ connectors, width, height }: Props) {
  return (
    <svg
      className="connection-lines"
      width={width}
      height={height}
      style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
    >
      {connectors.map((segment) => (
        <motion.polyline
          key={segment.id}
          points={segment.points.map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        />
      ))}
    </svg>
  );
}
