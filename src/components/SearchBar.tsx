import { useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import type { Person } from '../types/family';
import './SearchBar.css';

interface Props {
  people: Person[];
  onSelect: (id: string) => void;
}

export default function SearchBar({ people, onSelect }: Props) {
  const [query, setQuery] = useState('');

  const fuse = useMemo(
    () =>
      new Fuse(people, {
        keys: ['firstname', 'lastname', 'othernames', 'alias'],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [people],
  );

  const results = query.trim() ? fuse.search(query, { limit: 8 }) : [];

  function handleSelect(person: Person) {
    onSelect(person.id);
    setQuery('');
  }

  return (
    <div className="search-bar">
      <input
        type="search"
        className="search-bar__input"
        placeholder="Rechercher une personne…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {results.length > 0 && (
        <ul className="search-bar__results">
          {results.map(({ item }) => (
            <li key={item.id}>
              <button type="button" onClick={() => handleSelect(item)}>
                <span>{item.firstname}{item.alias ? ` « ${item.alias} »` : ''} {item.lastname}</span>
                {item.birthYear && <span className="search-bar__year">{item.birthYear}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
