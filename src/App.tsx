import { useRef, useState } from 'react';
import FamilyTreeView from './components/FamilyTreeView';
import SearchBar from './components/SearchBar';
import PersonDetail from './components/PersonDetail';
import TreeErrorBoundary from './components/TreeErrorBoundary';
import { useFamilyData } from './hooks/useFamilyData';
import './App.css';

function App() {
  const { people, byId, issues } = useFamilyData();

  // null = global view (every blood line shown as its own block).
  const [focusId, setFocusId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const previousFocusIdRef = useRef<string | null>(null);

  const selectedPerson = selectedId ? (byId.get(selectedId) ?? null) : null;

  // Clicking a card just opens its detail panel, keeping the current view.
  function handleSelect(id: string) {
    setSelectedId(id);
  }

  // Search results and links inside the detail panel jump across the tree,
  // so the view recenters on the newly selected person.
  function handleNavigate(id: string) {
    previousFocusIdRef.current = focusId;
    setSelectedId(id);
    setFocusId(id);
  }

  function handleResetView() {
    previousFocusIdRef.current = focusId;
    setFocusId(null);
    setSelectedId(null);
  }

  if (people.length === 0) {
    return (
      <div className="app-empty">
        <p>Aucune personne trouvée dans <code>src/data/family.json</code>.</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-left">
          <h1>Arbre généalogique</h1>
          <button
            type="button"
            className="app__reset-btn"
            onClick={handleResetView}
            disabled={focusId === null}
          >
            Vue globale
          </button>
        </div>
        <SearchBar people={people} onSelect={handleNavigate} />
      </header>

      {issues.length > 0 && (
        <div className="app__warning">
          {issues.length} incohérence(s) détectée(s) dans les données — voir la console pour le détail.
        </div>
      )}

      <main className="app__tree">
        <TreeErrorBoundary key={focusId ?? '__global__'} onReset={() => setFocusId(previousFocusIdRef.current)}>
          <FamilyTreeView
            people={people}
            byId={byId}
            focusId={focusId}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
        </TreeErrorBoundary>
      </main>

      <PersonDetail
        person={selectedPerson}
        people={people}
        byId={byId}
        onSelect={handleNavigate}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}

export default App;
