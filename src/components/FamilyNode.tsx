import { motion } from 'framer-motion';
import type { Person } from '../types/family';
import { CARD_HEIGHT, CARD_WIDTH } from '../lib/layout';
import './FamilyNode.css';

interface Props {
  id: string;
  x: number;
  y: number;
  person: Person;
  isSelected: boolean;
  isFocused: boolean;
  onSelect: (id: string) => void;
}

export function initials(names: string[]): string {
  const firstLetters = names.map(name => name.charAt(0));
  return firstLetters.join('')
}

function lifespan(person: Person): string {
  let birth_title = ""
  if (person.gender == 'male') {
    birth_title = 'né'
  } else { birth_title = 'née'}
  if (person.birthYear && person.deathYear) return `${person.birthYear} – ${person.deathYear}`;
  if (person.birthYear) return `${birth_title} en ${person.birthYear}`;
  if (person.deathYear) return `décédé·e en ${person.deathYear}`;
  return '';
}

export default function FamilyNode({ id, x, y, person, isSelected, isFocused, onSelect }: Props) {
  return (
    <motion.button
      id={id}
      type="button"
      className={`family-node${isSelected ? ' family-node--selected' : ''}${isFocused ? ' family-node--root' : ''}`}
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        left: x,
        top: y,
      }}
      onClick={() => onSelect(person.id)}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
    >
      <span className="family-node__avatar">
        {person.photo ? (
          <img src={person.photo} alt="" />
        ) : (
          <span className="family-node__initials">{initials([person.firstname, person.lastname])}</span>
        )}
      </span>
      <span className="family-node__info">
        <span className="family-node__name">
          {person.firstname}{person.alias ? ` « ${person.alias} »` : ''} {person.lastname}
        </span>
        <span className="family-node__years">{lifespan(person)}</span>
      </span>
    </motion.button>
  );
}
