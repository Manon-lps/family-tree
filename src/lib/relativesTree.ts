import type { Node as TreeNode } from 'relatives-tree/lib/types';
import type { Person } from '../types/family';

/**
 * Converts our flat Person[] (parents/spouses as id arrays) into the Node[]
 * shape relatives-tree expects (parents/children/spouses as typed relations).
 * `children` has to be derived here since Person only stores `parents`.
 * `siblings` is left empty on purpose — relatives-tree's own samples do the
 * same and it derives siblings itself from shared parents; the explicit
 * field is only for siblings that share no recorded parent in the data.
 *
 * `type` values are plain string literals rather than the library's RelType
 * enum: RelType is a `const enum`, which can't be imported as a value under
 * verbatimModuleSyntax. The strings match its members exactly, so the cast
 * at the end is safe.
 */
export function toTreeNodes(people: Person[]): TreeNode[] {
  const byId = new Map(people.map((p) => [p.id, p]));

  const childrenOf = new Map<string, string[]>();
  for (const person of people) {
    for (const parentId of person.parents) {
      if (!byId.has(parentId)) continue;
      const list = childrenOf.get(parentId) ?? [];
      list.push(person.id);
      childrenOf.set(parentId, list);
    }
  }

  const nodes = people.map((person) => ({
    id: person.id,
    gender: person.gender ?? 'female',
    parents: person.parents.filter((id) => byId.has(id)).map((id) => ({ id, type: 'blood' })),
    children: (childrenOf.get(person.id) ?? []).map((id) => ({ id, type: 'blood' })),
    siblings: [],
    spouses: person.spouses.filter((id) => byId.has(id)).map((id) => ({ id, type: 'married' })),
  }));

  return nodes as unknown as TreeNode[];
}
