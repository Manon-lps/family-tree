import * as dagre from 'dagre';
import type { Person } from '../types/family';
import { CARD_HEIGHT, CARD_WIDTH, MARGIN, NODE_SEP, RANK_SEP, UNION_NODE_SIZE } from './layout';

export interface PersonNodePosition {
  id: string;
  x: number; // top-left px
  y: number; // top-left px
}

export interface FamilyUnitPosition {
  id: string; // "fu:p1_p2"
  parentIds: string[];
  childIds: string[];
  x: number; // center px
  y: number; // center px
}

export interface Point {
  x: number;
  y: number;
}

export interface ConnectorSegment {
  id: string;
  points: Point[];
}

export interface FamilyTreeLayout {
  personNodes: PersonNodePosition[];
  familyUnits: FamilyUnitPosition[];
  connectors: ConnectorSegment[];
  canvasWidth: number;
  canvasHeight: number;
}

interface FamilyUnit {
  parentIds: string[];
  childIds: string[];
}

function unionKey(ids: string[]): string {
  return [...ids].sort().join('|');
}

/**
 * Groups people into "family units" (a couple, or a single parent, plus
 * their children) so dagre — which only understands plain nodes/edges — can
 * lay out marriages as a shared junction instead of needing to know what a
 * couple is. The same canonical key is used for parent-sets and spouse
 * pairs, so a couple that both has children together and is each other's
 * recorded spouse collapses into one unit automatically.
 */
function buildFamilyUnits(people: Person[], byId: Map<string, Person>): Map<string, FamilyUnit> {
  const units = new Map<string, FamilyUnit>();

  for (const person of people) {
    const validParents = person.parents.filter((id) => byId.has(id));
    if (validParents.length === 0) continue;
    const key = unionKey(validParents);
    const unit = units.get(key) ?? { parentIds: [...validParents].sort(), childIds: [] };
    unit.childIds.push(person.id);
    units.set(key, unit);
  }

  for (const person of people) {
    for (const spouseId of person.spouses) {
      if (!byId.has(spouseId)) continue;
      const key = unionKey([person.id, spouseId]);
      if (!units.has(key)) {
        units.set(key, { parentIds: key.split('|'), childIds: [] });
      }
    }
  }

  return units;
}

export function layoutFamilyTree(people: Person[]): FamilyTreeLayout {
  const byId = new Map(people.map((p) => [p.id, p]));
  const units = buildFamilyUnits(people, byId);

  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: 'TB', nodesep: NODE_SEP, ranksep: RANK_SEP, marginx: MARGIN, marginy: MARGIN });
  g.setDefaultEdgeLabel(() => ({}));

  for (const person of people) {
    g.setNode(person.id, { width: CARD_WIDTH, height: CARD_HEIGHT });
  }
  for (const [key, unit] of units) {
    const unitId = `fu:${key.replace(/\|/g, '_')}`;
    g.setNode(unitId, { width: UNION_NODE_SIZE, height: UNION_NODE_SIZE });
    for (const parentId of unit.parentIds) {
      g.setEdge(parentId, unitId, { weight: 8 });
    }
    for (const childId of unit.childIds) {
      g.setEdge(unitId, childId, { weight: 1 });
    }
  }

  dagre.layout(g);

  const personNodes: PersonNodePosition[] = people.map((person) => {
    const node = g.node(person.id);
    return { id: person.id, x: node.x - CARD_WIDTH / 2, y: node.y - CARD_HEIGHT / 2 };
  });

  const familyUnits: FamilyUnitPosition[] = [];
  const connectors: ConnectorSegment[] = [];

  for (const [key, unit] of units) {
    const unitId = `fu:${key.replace(/\|/g, '_')}`;
    const unitNode = g.node(unitId);
    familyUnits.push({ id: unitId, parentIds: unit.parentIds, childIds: unit.childIds, x: unitNode.x, y: unitNode.y });

    const parentXs = unit.parentIds.map((id) => g.node(id).x);
    for (const parentId of unit.parentIds) {
      const parentNode = g.node(parentId);
      const parentBottomY = parentNode.y + CARD_HEIGHT / 2;
      connectors.push({
        id: `${unitId}:parent:${parentId}`,
        points: [
          { x: parentNode.x, y: parentBottomY },
          { x: parentNode.x, y: unitNode.y },
        ],
      });
    }
    if (unit.parentIds.length === 2) {
      connectors.push({
        id: `${unitId}:marriage-bar`,
        points: [
          { x: Math.min(...parentXs), y: unitNode.y },
          { x: Math.max(...parentXs), y: unitNode.y },
        ],
      });
    }

    if (unit.childIds.length > 0) {
      const childNodes = unit.childIds.map((id) => g.node(id));
      const childTopY = childNodes[0].y - CARD_HEIGHT / 2;
      const childRowY = (unitNode.y + childTopY) / 2;
      const childXs = childNodes.map((n) => n.x);

      connectors.push({
        id: `${unitId}:trunk`,
        points: [
          { x: unitNode.x, y: unitNode.y },
          { x: unitNode.x, y: childRowY },
        ],
      });
      if (unit.childIds.length > 1) {
        connectors.push({
          id: `${unitId}:sibling-bar`,
          points: [
            { x: Math.min(...childXs), y: childRowY },
            { x: Math.max(...childXs), y: childRowY },
          ],
        });
      }
      for (const childId of unit.childIds) {
        const childNode = g.node(childId);
        connectors.push({
          id: `${unitId}:child:${childId}`,
          points: [
            { x: childNode.x, y: childRowY },
            { x: childNode.x, y: childTopY },
          ],
        });
      }
    }
  }

  const maxX = Math.max(
    0,
    ...personNodes.map((n) => n.x + CARD_WIDTH),
    ...familyUnits.map((u) => u.x + UNION_NODE_SIZE / 2),
  );
  const maxY = Math.max(
    0,
    ...personNodes.map((n) => n.y + CARD_HEIGHT),
    ...familyUnits.map((u) => u.y + UNION_NODE_SIZE / 2),
  );

  return {
    personNodes,
    familyUnits,
    connectors,
    canvasWidth: maxX + MARGIN,
    canvasHeight: maxY + MARGIN,
  };
}
