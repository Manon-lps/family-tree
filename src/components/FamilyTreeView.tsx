import { useEffect, useMemo, useRef } from 'react';
import { TransformWrapper, TransformComponent, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';
import ReactFamilyTree from 'react-family-tree';
import type { ExtNode } from 'relatives-tree/lib/types';
import FamilyNode from './FamilyNode';
import { toTreeNodes } from '../lib/relativesTree';
import { CELL_HEIGHT, CELL_WIDTH } from '../lib/layout';
import type { Person } from '../types/family';
import './FamilyTreeView.css';

interface Props {
  people: Person[];
  byId: Map<string, Person>;
  rootId: string;
  onSelect: (id: string) => void;
}

export default function FamilyTreeView({ people, byId, rootId, onSelect }: Props) {
  const nodes = useMemo(() => toTreeNodes(people), [people]);
  const transformRef = useRef<ReactZoomPanPinchRef | null>(null);

  useEffect(() => {
    transformRef.current?.centerView(undefined, 300);
  }, [rootId]);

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
        <ReactFamilyTree
          nodes={nodes}
          rootId={rootId}
          width={CELL_WIDTH}
          height={CELL_HEIGHT}
          className="tree-canvas"
          renderNode={(node: ExtNode) => {
            const person = byId.get(node.id);
            if (!person) return null;
            return (
              <FamilyNode key={node.id} node={node} person={person} isRoot={node.id === rootId} onSelect={onSelect} />
            );
          }}
        />
      </TransformComponent>
    </TransformWrapper>
  );
}
