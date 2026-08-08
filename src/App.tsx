import { useState } from 'react';
import FamilyTreeView from './components/FamilyTreeView';
import SearchBar from './components/SearchBar';
import PersonDetail from './components/PersonDetail';
import TreeErrorBoundary from './components/TreeErrorBoundary';
import { useFamilyData } from './hooks/useFamilyData';
import './App.css';

function App() {
  const { people, byId, issues } = useFamilyData();

  const [rootId, setRootId] = useState<string | null>(people[0]?.id ?? null);
  const [showDetail, setShowDetail] = useState(true);

  const rootPerson = showDetail && rootId ? (byId.get(rootId) ?? null) : null;

  // Clicking any card — in the tree, in search results, or in the detail
  // panel's relative lists — recenters the tree on that person and brings
  // the detail panel back if it had been closed.
  function handleNavigate(id: string) {
    setRootId(id);
    setShowDetail(true);
  }

  if (people.length === 0 || !rootId) {
    return (
      <div className="app-empty">
        <p>Aucune personne trouvée dans <code>src/data/family.json</code>.</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Arbre généalogique</h1>
        <SearchBar people={people} onSelect={handleNavigate} />
      </header>

      {issues.length > 0 && (
        <div className="app__warning">
          {issues.length} incohérence(s) détectée(s) dans les données — voir la console pour le détail.
        </div>
      )}

      <main className="app__tree">
        <TreeErrorBoundary key={rootId} onReset={() => setRootId(people[0]?.id ?? null)}>
          <FamilyTreeView people={people} byId={byId} rootId={rootId} onSelect={handleNavigate} />
        </TreeErrorBoundary>
      </main>

      <PersonDetail
        person={rootPerson}
        people={people}
        byId={byId}
        onSelect={handleNavigate}
        onClose={() => setShowDetail(false)}
      />
    </div>
  );
}

export default App;
