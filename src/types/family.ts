export type Gender = 'male' | 'female';

export interface Person {
  id: string;
  name: string;
  birthYear?: string;
  deathYear?: string;
  notes?: string;
  parents: string[];
  spouses: string[];
  photo?: string;
  gender?: Gender;
}

export interface ValidationIssue {
  personId: string;
  message: string;
}
