import { Component, type ReactNode } from 'react';
import './TreeErrorBoundary.css';

interface Props {
  children: ReactNode;
  onReset: () => void;
}

interface State {
  hasError: boolean;
}

// Layout is computed by dagre, a mature general-purpose graph library, so a
// crash here most likely means malformed family data (e.g. an accidental
// parent/child cycle) rather than a library bug. A crash inside
// FamilyTreeView would otherwise unmount the whole app and force a page
// refresh — this catches it and offers a way back to a known-good view
// instead.
export default class TreeErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[family-tree] Erreur lors du calcul de l\'arbre :', error);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    this.props.onReset();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="tree-error">
          <p>Impossible d'afficher l'arbre pour cette personne.</p>
          <button type="button" onClick={this.handleReset}>
            Revenir à la vue précédente
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
