import { useMemo } from 'react';
import rawFamilyData from '../data/family.json';
import type { Person, ValidationIssue } from '../types/family';

function validate(people: Person[]): ValidationIssue[] {
  const ids = new Set(people.map((p) => p.id));
  const issues: ValidationIssue[] = [];

  const seenIds = new Set<string>();
  for (const person of people) {
    if (seenIds.has(person.id)) {
      issues.push({
        personId: person.id,
        message: `L'id "${person.id}" est utilisé par plusieurs personnes ("${person.firstname} ${person.lastname}" entre autres) — elles vont se superposer dans l'arbre.`,
      });
    }
    seenIds.add(person.id);
  }

  for (const person of people) {
    for (const parentId of person.parents) {
      if (!ids.has(parentId)) {
        issues.push({
          personId: person.id,
          message: `"${person.firstname} ${person.lastname}" (${person.id}) référence un parent inconnu : "${parentId}"`,
        });
      }
    }
    for (const spouseId of person.spouses) {
      if (!ids.has(spouseId)) {
        issues.push({
          personId: person.id,
          message: `"${person.firstname} ${person.lastname}" (${person.id}) référence un·e conjoint·e inconnu·e : "${spouseId}"`,
        });
      } else {
        const spouse = people.find((p) => p.id === spouseId);
        if (spouse && !spouse.spouses.includes(person.id)) {
          issues.push({
            personId: person.id,
            message: `"${person.firstname} ${person.lastname}" (${person.id}) est marié·e à "${spouseId}" mais la relation n'est pas réciproque dans family.json`,
          });
        }
      }
    }
    if (person.parents.length > 2) {
      issues.push({
        personId: person.id,
        message: `"${person.firstname} ${person.lastname}" (${person.id}) a plus de 2 parents déclarés (${person.parents.length})`,
      });
    }
  }

  return issues;
}

export interface FamilyData {
  people: Person[];
  byId: Map<string, Person>;
  issues: ValidationIssue[];
}

export function useFamilyData(): FamilyData {
  return useMemo(() => {
    const people = rawFamilyData as Person[];
    const issues = validate(people);

    if (issues.length > 0) {
      console.warn(
        `[family-tree] ${issues.length} problème(s) détecté(s) dans family.json :\n` +
          issues.map((issue) => `  - ${issue.message}`).join('\n'),
      );
    }

    const byId = new Map(people.map((p) => [p.id, p]));
    return { people, byId, issues };
  }, []);
}
