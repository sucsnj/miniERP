import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import styles from '@/styles/masonry.module.css';

interface MasonryProps {
  children: ReactNode;
  minColumnWidth?: number;
  maxColumns?: number;
  gap?: number;
  className?: string;
}

interface ItemPosition {
  left: number;
  top: number;
  width: number;
}

type MasonryLayout =
  | { mode: 'single' }
  | { mode: 'positioned'; height: number; positions: ItemPosition[] };

function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

function areLayoutsEqual(a: MasonryLayout | null, b: MasonryLayout | null): boolean {
  if (a === b) return true;
  if (!a || !b || a.mode !== b.mode) return false;
  if (a.mode === 'single' && b.mode === 'single') return true;
  if (a.mode !== 'positioned' || b.mode !== 'positioned') return false;
  if (a.height !== b.height || a.positions.length !== b.positions.length) return false;
  return a.positions.every((pos, index) => {
    const other = b.positions[index];
    return pos.left === other.left && pos.top === other.top && pos.width === other.width;
  });
}

function computeMasonryLayout(
  containerWidth: number,
  itemHeights: number[],
  minColumnWidth: number,
  maxColumns: number,
  gap: number
): MasonryLayout | null {
  if (containerWidth <= 0) return null;

  const count = itemHeights.length;
  if (count === 0) return { mode: 'single' };

  const availableCols = Math.floor((containerWidth + gap) / (minColumnWidth + gap));
  const cols = Math.min(maxColumns, count, Math.max(1, availableCols));
  if (cols <= 1) return { mode: 'single' };

  const colWidth = roundMetric((containerWidth - gap * (cols - 1)) / cols);
  const colHeights = new Array<number>(cols).fill(0);
  const positions: ItemPosition[] = new Array<ItemPosition>(count);

  for (let index = 0; index < count; index += 1) {
    let targetCol = 0;
    for (let col = 1; col < cols; col += 1) {
      if (colHeights[col] < colHeights[targetCol]) {
        targetCol = col;
      }
    }

    const left = roundMetric(targetCol * (colWidth + gap));
    const top = roundMetric(colHeights[targetCol]);
    positions[index] = { left, top, width: colWidth };
    colHeights[targetCol] += itemHeights[index] + gap;
  }

  const height = Math.max(0, Math.ceil(Math.max(...colHeights) - gap));
  return { mode: 'positioned', height, positions };
}

export default function Masonry({
  children,
  minColumnWidth = 260,
  maxColumns = 4,
  gap = 12,
  className,
}: MasonryProps) {
  const items = useMemo(() => Children.toArray(children), [children]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const [layout, setLayout] = useState<MasonryLayout | null>(null);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const heights = items.map((_, index) => itemRefs.current[index]?.offsetHeight ?? 0);
    const next = computeMasonryLayout(container.clientWidth, heights, minColumnWidth, maxColumns, gap);
    setLayout((current) => (areLayoutsEqual(current, next) ? current : next));
  }, [gap, items, maxColumns, minColumnWidth]);

  const scheduleMeasure = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      measure();
    });
  }, [measure]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      scheduleMeasure();
    });

    if (containerRef.current) observer.observe(containerRef.current);
    for (let index = 0; index < items.length; index += 1) {
      const node = itemRefs.current[index];
      if (node) observer.observe(node);
    }

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [items, scheduleMeasure]);

  const containerClass = layout?.mode === 'positioned'
    ? styles.masonryPositioned
    : layout?.mode === 'single'
      ? styles.masonrySingle
      : styles.masonryFallback;

  const containerStyle = layout?.mode === 'positioned'
    ? { height: `${layout.height}px` }
    : layout?.mode === 'single' || layout === null
      ? { gap: `${gap}px` }
      : undefined;

  return (
    <div
      ref={containerRef}
      className={className ? `${containerClass} ${className}` : containerClass}
      style={containerStyle}
    >
      {items.map((child, index) => {
        const position = layout?.mode === 'positioned' ? layout.positions[index] : undefined;
        const itemKey = isValidElement(child) && child.key !== null ? child.key : index;
        return (
          <div
            key={itemKey}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            className={position ? `${styles.item} ${styles.itemPositioned}` : styles.item}
            style={
              position
                ? {
                    width: `${position.width}px`,
                    left: `${position.left}px`,
                    top: `${position.top}px`,
                  }
                : undefined
            }
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}
