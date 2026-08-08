export type Gender = 'male' | 'female';

export interface Person {
  id: string;
  firstname: string;
  lastname: string;
  othernames: string[];
  alias?: string;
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
