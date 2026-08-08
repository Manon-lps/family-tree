import { AnimatePresence, motion } from 'framer-motion';
import type { Person } from '../types/family';
import './PersonDetail.css';
import { initials } from './FamilyNode';

interface Props {
  person: Person | null;
  people: Person[];
  byId: Map<string, Person>;
  onSelect: (id: string) => void;
  onClose: () => void;
}

function RelatedList({
  title,
  people,
  onSelect,
}: {
  title: string;
  people: Person[];
  onSelect: (id: string) => void;
}) {
  if (people.length === 0) return null;
  return (
    <div className="person-detail__section">
      <h3>{title}</h3>
      <ul>
        {people.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => onSelect(p.id)}>
              {p.firstname} {p.othernames.join(' ')} {p.lastname}
              {p.birthYear ? ` (${p.birthYear})` : ''}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PersonDetail({ person, people, byId, onSelect, onClose }: Props) {
  const parents = person ? person.parents.map((id) => byId.get(id)).filter((p): p is Person => !!p) : [];
  const spouses = person ? person.spouses.map((id) => byId.get(id)).filter((p): p is Person => !!p) : [];
  let spouses_title = ""
  if (spouses[0]?.gender == "male") {
    spouses_title = "Conjoint"
  } else { spouses_title = "Conjointe" };
  const children = person ? people.filter((p) => p.parents.includes(person.id)) : [];
  const siblings = person
    ? people.filter(
        (p) => p.id !== person.id && p.parents.length > 0 && p.parents.some((id) => person.parents.includes(id)),
      )
    : [];

  return (
    <AnimatePresence>
      {person && (
        <motion.aside
          className="person-detail"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        >
          <button type="button" className="person-detail__close" onClick={onClose} aria-label="Fermer">
            ×
          </button>

          <div className="person-detail__header">
            <span className="person-detail__avatar">
              {person.photo ? (
                <img src={person.photo} alt="" />
              ) : (
                <span>
                  {initials([person.firstname, person.lastname])}
                </span>
              )}
            </span>
            <div>
              <h2>
                {[
                  person.firstname,
                  person.alias && `« ${person.alias} »`,
                  ...person.othernames,
                  person.lastname,
                ]
                  .filter(Boolean)
                  .join(' ')}
              </h2>
              {(person.birthYear || person.deathYear) && (
                <p className="person-detail__years">
                  {person.birthYear || '?'} – {person.deathYear || 'présent'}
                </p>
              )}
            </div>
          </div>

          {person.notes && <p className="person-detail__notes">{person.notes}</p>}

          <RelatedList title="Parents" people={parents} onSelect={onSelect} />
          <RelatedList title={spouses_title} people={spouses} onSelect={onSelect} />
          <RelatedList title="Enfants" people={children} onSelect={onSelect} />
          <RelatedList title="Frères et sœurs" people={siblings} onSelect={onSelect} />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
