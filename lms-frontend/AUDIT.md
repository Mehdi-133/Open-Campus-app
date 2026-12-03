# Audit d'architecture — Brief 3

Date : 3 décembre 2026. Version de référence : tag `brief2-baseline` (`acc0ad8`).
Périmètre : `lms-frontend/src`, 78 fichiers JS/JSX, 6 528 lignes.
Méthode : lecture statique et recherches reproductibles (§7). Aucune modification de code.

Mesures : `useState` 66 · `useEffect` 3 · `useContext` 1 · `useMemo` 1 · `useCallback` 11.

## 1. États globaux et prop drilling

| # | Constat | Emplacement | Catégorie | Décision |
|---|---|---|---|---|
| G-1 | Session globale dans Context, 15 consommateurs | `store/AuthContext.jsx:19-20` | client global | `authSlice` (Redux) |
| G-2 | Données serveur détenues par un layout qui n'affiche aucun cours | `LearnerLayout.jsx:22-24` puis `Outlet:78-88` | serveur | `useQuery(['enrollments','me'])` |
| G-3 | Ces données traversent trois composants | `LearnerLayout:78` → `DashboardScreen:6` → `LearnerDashboard:18` | prop drilling | lecture directe depuis le cache |
| G-4 | `getMyEnrollments` appelé deux fois | `useLearner.js:11`, `useBrief2.js:34` | serveur dupliqué | une seule query key |
| G-5 | Valeur d'`Outlet context` non mémoïsée | `AdminLayout.jsx:41`, `TrainerLayout.jsx:32` | rendu superflu | sélecteurs Redux |
| G-6 | Câblage `AppShell` copié dans trois layouts | `LearnerLayout:70`, `AdminLayout:33`, `TrainerLayout:24` | composition dupliquée | layout unique piloté par le rôle |
| G-7 | Feedback de mutation réimplémenté six fois | `LoginForm:27`, `CourseDetailScreen:20`, `TrainerCoursesPage:69`, `CourseBuilder:48`, `UsersPage:62/73`, `CoursesPage:61` | UI partagée | `uiSlice.notifications` |
| L-1 | Champs de formulaire locaux à conserver | `LoginForm` (5), `UserForm` (5), `CourseBuilder` (8) | local | `useState` |
| L-2 | État dérivé calculé, non stocké | `CourseDetailScreen:25`, `LearnerDashboard` | dérivé | dériver du cache |

La dette porte sur la **propriété** des données et la duplication, pas sur le volume de code.

## 2. Appels API et doublons

27 appels HTTP répartis dans 8 fichiers de services.

- `GET /enrollments/me` possède deux consommateurs indépendants (`useLearner.js:11`, `useBrief2.js:34`) : deux copies d'une même vérité serveur.
- L'en-tête `Authorization: Bearer …` est reconstruit dans six fichiers de services ; l'aide `authConfig()` est dupliquée dans `learningService.js:7` et `trainerService.js:11`.
- Une seule instance Axios existe déjà (`services/client.js`), mais les intercepteurs sont enregistrés dans un composant React (`AuthContext.jsx:62`) : responsabilité HTTP et responsabilité d'état mélangées.

## 3. useEffect et data-fetching manuel

Trois effets seulement :

- `hooks/useFetch.js:15` : point de fetch unique pour toutes les lectures distantes, avec `AbortController` et indicateur `active` (à migrer vers `useQuery`).
- `store/AuthContext.jsx:30` : restauration de session par `GET /auth/me` (à migrer vers un thunk).
- `store/AuthContext.jsx:62` : enregistrement de l'interceptor 401 (à déplacer dans la couche Axios).

L'invalidation après mutation est manuelle : six écrans (`CatalogueScreen`, `ModulePlayerScreen`, `LearnRedirectScreen`, `TrainerLearnersScreen`, `TrainerBuilderScreen`, `TrainerCoursesScreen`) utilisent un compteur `retryKey`, et `CourseDetailScreen:18-19` en utilise deux. Ce mécanisme réinvente `invalidateQueries`.

## 4. Incohérences entre interface et serveur

- Deux listes d'inscriptions indépendantes peuvent diverger après une mutation.
- Le changement de statut d'un cours (`TrainerCoursesScreen:35-49`) attend la réponse serveur puis force un rechargement : aucun retour visuel immédiat et aucun rollback.
- Le bouton d'inscription repose sur une liste locale ; le 409 est géré comme un cas à part (`CourseDetailScreen:43-51`).

## 5. Fonctionnalités critiques à tester

| Scénario | Raison |
|---|---|
| Connexion : validation, bouton désactivé, saisie préservée | point d'entrée de toute session |
| 401 hors login | purge du token et retour au login |
| 403 sur route protégée | session conservée, accès refusé |
| Catalogue loading / error / empty | états de données serveur |
| Module verrouillé | règle pédagogique, source de vérité serveur |
| Inscription en 409 | ne doit jamais afficher un faux succès |
| Statut Formateur optimiste + rollback | démonstration demandée en soutenance |

## 6. Décision d'architecture

| État | Propriétaire |
|---|---|
| Champs de formulaire, modale, onglet | `useState` local |
| Session, token, rôle, notifications, sidebar | Redux Toolkit |
| Cours, inscriptions, progression, builder, utilisateurs | TanStack Query |

Redux ne doit jamais servir de cache pour les données serveur.

## 7. Commandes reproductibles

```bash
cd lms-frontend
grep -rn "useEffect(" src
grep -rn "useContext(\|useOutletContext(" src
grep -rln "useAuth()" src
grep -rc "useState(" src | grep -v ':0'
grep -rn "instance\.\(get\|post\|put\|patch\|delete\)(" src/services
grep -rn "retryKey\|Retry" src/routes
```

## 8. Organisation cible (OCF-93)

### Arborescence

```
src/
  app/            configuration globale de l'application
    store.js        configureStore (auth + ui), DevTools
    hooks.js        useAppDispatch / useAppSelector
    queryClient.js  staleTime, gcTime, retry
    queryKeys.js    fabrique de clés, jamais de clé en dur
  features/
    auth/           authSlice.js · selectors.js · thunks.js
    catalogue/      hooks.js (liste, détail, prefetch)
    learner/        hooks.js (inscriptions, progression)
    trainer/        hooks.js (cours, builder, apprenants)
    admin/          hooks.js (utilisateurs, cours)
  components/      UI partagée sans logique métier (AppShell, FormField…)
  routes/          inchangé : déjà organisé par domaine depuis Brief 2
  services/        inchangé : adaptateurs HTTP purs
  utils/           inchangé : fonctions pures
  test/            setup.js · testUtils.jsx
  mocks/           handlers.js · server.js
```

`features/` regroupe par **domaine métier** ce que le type de fichier dispersait auparavant : un hook, un slice et un sélecteur du même domaine vivent ensemble. `services/` reste séparé car il parle à un système externe (§1, question OCF-93).

### Propriété des états

La règle est définie en §6 et reste la référence unique :

- `useState` local pour ce qu'un seul composant utilise ;
- Redux pour la session, le rôle et l'interface partagée ;
- TanStack Query pour toute donnée provenant du serveur.

Conséquence directe : aucun tableau de cours, d'inscriptions ou d'utilisateurs ne sera ajouté au store.

### Conventions de nommage

| Élément | Règle | Exemple |
|---|---|---|
| Hook de feature | `use` + nom métier | `useMyEnrollments` |
| Slice | nom + `Slice.js` | `authSlice.js` |
| Sélecteur | `select` + valeur | `selectIsAuthenticated` |
| Thunk | verbe + nom + `Thunk` | `bootstrapSessionThunk` |
| Clé de cache | fabrique `queryKeys.domaine.action(args)` | `queryKeys.enrollments.me()` |
| Handler MSW | `handlers.<domaine>.<verbe>` | `handlers.enrollments.list` |

### Migration progressive

Aucun déplacement de masse. Les dossiers `app/` et `features/` sont créés **au moment où la feature concernée est migrée** ; les anciens fichiers restent jusqu'à leur ticket. Après chaque étape : `npm run lint` et `npm run build` doivent passer. C'est la condition de non-régression.
