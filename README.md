# Arbre généalogique familial

Site statique en lecture seule pour consulter l'arbre généalogique de la famille : recherche, zoom/déplacement tactile ou à la souris, fiche détaillée par personne. Pas de compte, pas de formulaire — la seule personne qui modifie les données, c'est toi, en local.

## Ajouter ou modifier une personne

Toutes les données sont dans **`src/data/family.json`**. C'est une liste de personnes, chacune sous cette forme :

```json
{
  "id": "p12",
  "firstname": "Prénom",
  "lastname": "Nom",
  "othernames": [],
  "alias": "",
  "birthYear": "1990",
  "deathYear": "",
  "notes": "",
  "parents": ["p3", "p5"],
  "spouses": ["p13"],
  "photo": "",
  "gender": "female"
}
```

- **`id`** : identifiant unique, à inventer (ex. `p12`). Sert uniquement à faire les liens ci-dessous, n'apparaît jamais à l'écran.
- **`firstname`** / **`lastname`** : prénom et nom affichés.
- **`othernames`** : liste de prénoms/noms supplémentaires (deuxièmes prénoms, nom de jeune fille…), affichés dans la fiche détaillée (facultatif, `[]` si aucun).
- **`alias`** : surnom affiché entre guillemets à côté du prénom, ex. `« Titi »` (facultatif, `""` ou absent si aucun).
- **`birthYear`** / **`deathYear`** : années en texte, ou `""` si inconnue/vivante.
- **`notes`** : texte libre, affiché dans la fiche détaillée (facultatif).
- **`parents`** : liste des `id` des parents (0, 1 ou 2).
- **`spouses`** : liste des `id` des conjoint·e·s. **Pense à ajouter la relation dans les deux sens** (si `p12` a `p13` comme conjoint·e, `p13` doit aussi avoir `p12` dans ses `spouses`) — sinon un avertissement s'affiche dans la console du navigateur.
- **`photo`** : chemin vers une photo (facultatif, voir plus bas), ou `""`.
- **`gender`** : `"male"` ou `"female"` (facultatif, `"female"` par défaut). Sert uniquement à la disposition visuelle de l'arbre (de quel côté afficher un couple), pas à autre chose.

### Ajouter une photo

1. Dépose l'image dans `public/photos/` (crée le dossier si besoin), par exemple `public/photos/jeanne.jpg`.
2. Dans `family.json`, mets `"photo": "photos/jeanne.jpg"`.

### Republier le site

Une fois `family.json` modifié :

```bash
git add src/data/family.json
git commit -m "Ajoute Prénom Nom"
git push
```

Le push déclenche automatiquement le déploiement (voir plus bas) — le site public se met à jour en 1 à 2 minutes.

## Développement local

```bash
npm install
npm run dev
```

Ouvre ensuite l'adresse affichée dans le terminal (en général `http://localhost:5173`).

```bash
npm run build    # build de production dans dist/
npm run preview  # prévisualise le build de production
```

## Déploiement (GitHub Pages)

Le déploiement est automatique via GitHub Actions (`.github/workflows/deploy.yml`) : chaque `git push` sur `main` build le site et le publie.

**Réglage à faire une seule fois**, dans les paramètres du dépôt GitHub : *Settings → Pages → Build and deployment → Source* → choisir **"GitHub Actions"**.

Le site est ensuite disponible à `https://<utilisateur-github>.github.io/family-tree/`.

Si le dépôt est un jour renommé, mets aussi à jour `base: '/family-tree/'` dans `vite.config.ts`.

## Validation des données

Au chargement, le site vérifie que chaque `id` référencé dans `parents`/`spouses` existe bien, et que les relations `spouses` sont réciproques. En cas de souci, un avertissement détaillé s'affiche dans la console du navigateur (touche F12 → onglet "Console") — le site continue de fonctionner mais la personne concernée peut ne pas s'afficher correctement dans l'arbre.

## Structure du projet

```
src/
├── data/family.json        # toutes les données de l'arbre
├── types/family.ts         # types TypeScript (Person, ...)
├── hooks/useFamilyData.ts  # charge et valide family.json
├── lib/buildTree.ts        # transforme les données en structure pour la librairie d'arbre
├── components/
│   ├── FamilyTreeView.tsx  # zoom/pan + calcul de la disposition de l'arbre
│   ├── FamilyNode.tsx      # carte d'une personne
│   ├── ConnectionLines.tsx # lignes SVG entre les personnes
│   ├── SearchBar.tsx       # recherche par nom
│   └── PersonDetail.tsx    # panneau détail au clic sur une carte
└── App.tsx
```
