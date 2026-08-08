import { useEffect, useMemo, useRef } from 'react';
import { TransformWrapper, TransformComponent, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';
import FamilyNode from './FamilyNode';
import ConnectionLines from './ConnectionLines';
import { layoutFamilyTree } from '../lib/layoutFamilyTree';
import type { Person } from '../types/family';
import './FamilyTreeView.css';

interface Props {
  people: Person[];
  byId: Map<string, Person>;
  // Which card to pan/zoom the viewport to; null means "fit the whole tree".
  focusId: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function FamilyTreeView({ people, byId, focusId, selectedId, onSelect }: Props) {
  const layout = useMemo(() => layoutFamilyTree(people), [people]);
  const transformRef = useRef<ReactZoomPanPinchRef | null>(null);

  useEffect(() => {
    if (focusId) {
      transformRef.current?.zoomToElement(focusId, undefined, 400);
    } else {
      transformRef.current?.centerView(undefined, 400);
    }
  }, [focusId, layout]);

  return (
    <TransformWrapper
      ref={transformRef}
      initialScale={1}
      minScale={0.1}
      maxScale={2.5}
      centerOnInit
      wheel={{ step: 0.005 }}
      doubleClick={{ disabled: true }}
    >
      <TransformComponent wrapperClass="tree-viewport" contentClass="tree-content">
        <div className="tree-canvas" style={{ width: layout.canvasWidth, height: layout.canvasHeight }}>
          <ConnectionLines connectors={layout.connectors} width={layout.canvasWidth} height={layout.canvasHeight} />
          {layout.personNodes.map((pos) => {
            const person = byId.get(pos.id);
            if (!person) return null;
            return (
              <FamilyNode
                key={pos.id}
                id={pos.id}
                x={pos.x}
                y={pos.y}
                person={person}
                isSelected={pos.id === selectedId}
                isFocused={pos.id === focusId}
                onSelect={onSelect}
              />
            );
          })}
        </div>
      </TransformComponent>
    </TransformWrapper>
  );
}
