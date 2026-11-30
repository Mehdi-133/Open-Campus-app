# Open Campus — frontend LMS

[Maquettes et direction visuelle](./figma.md) · [Planification Jira](./jira-planification.md) · [Contrats API du backend](../fondations_API_LMS/docs/) · [Spécification OpenAPI](../fondations_API_LMS/docs/swagger.js) (UI sur `http://localhost:3001/api-docs`)

Interface React/Vite pour le catalogue public, le parcours d’apprentissage et le studio formateur. Les couleurs teal/lilac, la hiérarchie des cartes et les parcours suivent la référence Open Campus décrite dans `figma.md`.

## Démarrage

```bash
cd lms-frontend
npm install
cp .env.example .env.local
npm run dev
```

Le serveur Vite écoute par défaut sur `http://127.0.0.1:5173` et proxyfie `/api` vers `http://localhost:3001` (`API_PROXY_TARGET`). Le frontend appelle uniquement l’API via `VITE_API_BASE_URL`, qui vaut `/api` par défaut.

```bash
npm run lint
npm run build
npm run preview
```

Aucun secret ne doit être placé dans `.env` côté frontend : seules les variables préfixées `VITE_` sont exposées au navigateur. Le token de session est le seul élément persisté dans `localStorage` sous `lms.auth.token` ; il est effacé à la déconnexion et après une réponse 401. Le profil certifié vient toujours de `GET /api/auth/me`.

## Stack et contraintes

- React 19, Vite, React Router 7 en mode `BrowserRouter` avec `<Routes>/<Route>` déclaratifs.
- Axios dans une couche API partagée ; `ApiError` et `toApiError` normalisent les erreurs.
- Context API pour l’authentification ; hooks locaux pour les données. Aucun Redux Toolkit, React Query/TanStack Query ni autre librairie externe de state/fetch.
- Effets avec dépendances exactes, `AbortController`/drapeau `active`, aucun fetch pendant le rendu.
- Les gardes échouent fermés : session en chargement avant tout rendu protégé, 401 purge la session vers `/login`, 403 conserve la session et mène à `Accès refusé`.
- Le serveur reste source de vérité pour les verrous de modules, la progression, les rôles et les autorisations de cours.

## Routes

| Route | Accès | Rôle |
| --- | --- | --- |
| `/` | public | redirection vers `/login` |
| `/login` | public | connexion |
| `/403` | public | accès refusé |
| `/courses` | public | catalogue des cours publiés |
| `/courses/:courseId` | public | détail, programme publié et CTA d’inscription |
| `/dashboard` | protégé | apprenant — accueil |
| `/learner/courses` | protégé | apprenant — mes cours réels |
| `/learner/profile` | protégé | apprenant — profil |
| `/learn/:courseId` | protégé | apprenant — reprise calculée par le serveur |
| `/learn/:courseId/modules/:moduleId` | protégé | apprenant — lecteur de module |
| `/admin`, `/admin/users`, `/admin/courses` | protégé | administrateur |
| `/trainer` | protégé | formateur — redirection vers `/trainer/courses` |
| `/trainer/courses` | protégé | formateur — cours, statut et création |
| `/trainer/courses/:courseId/builder` | protégé | formateur — modules, ressources et upload |
| `/trainer/courses/:courseId/learners` | protégé | formateur — inscrits et progression |
| `*` | public | 404 |

`ProtectedRoute` puis `RoleGuard` sont des routes sans chemin qui rendent `<Outlet />`. Les layouts exposent données et actions par `useOutletContext()` ; les écrans restent présentationnels. Les URL dynamiques survivent au rechargement.

## Structure du code

| Dossier | Responsabilité |
| --- | --- |
| `src/routes/` | `AppRouter`, gardes partagées et un dossier par domaine (`auth/`, `public/`, `learner/`, `admin/`, `trainer/`, `shared/`). Chaque domaine contient son assemblage de `<Route>` et ses écrans dans `pages/`. |
| `src/store/` | `AuthContext` et le hook `useAuth` (contexte React uniquement ; aucun store externe). |
| `src/services/` | Client Axios partagé et adaptateurs d’endpoints par domaine. Aucune logique d’affichage. |
| `src/hooks/` | `useFetch` et hooks domaine qui mémorisent les requêtes et gèrent retry/abort. |
| `src/components/` | Composants de présentation regroupés par fonction, sans appel HTTP direct. |
| `src/utils/` | Fonctions pures de validation et de formatage. |

Cette organisation garde les décisions de route près des écrans qu’elles rendent, tout en laissant les services et le store réutilisables par tous les domaines.

## Contextes et hooks

| Élément | Responsabilité |
| --- | --- |
| `AuthContext` / `useAuth` | `user`, `token`, `login`, `logout`, `isAuthenticated`, `loading` ; bootstrap via `/auth/me` |
| `useFetch` | requête mémoïsée, `retryKey`, nettoyage/abort, états `idle/loading/success/error` |
| `useBrief2` | hooks domaine du catalogue, du détail et du parcours apprenant |
| `useAdmin` | données et mutations Admin pour les layouts/screens Admin |
| `useTrainer` | cours formateur, builder, inscrits et progression |
| `useOutletContext` | passage des actions/data des layouts vers les écrans |

Les hooks de requête reçoivent une fonction stable et un tableau de dépendances exact. Les mutations restent dans des handlers explicites ; la validation synchrone conserve la saisie en cas d’erreur récupérable.

## Endpoints utilisés

| Domaine | Endpoints |
| --- | --- |
| Session | `POST /api/auth/login`, `GET /api/auth/me` |
| Catalogue public | `GET /api/courses`, `GET /api/courses/:id` |
| Inscription et parcours | `POST /api/courses/:courseId/enroll`, `GET /api/enrollments/me`, `GET /api/courses/:courseId/my-learning`, `GET /api/courses/:courseId/resume`, `GET /api/courses/:id/modules` |
| Progression | `POST /api/modules/:resourceId/consult`, `POST /api/modules/:moduleId/complete` |
| Formateur | `GET /api/trainer/courses`, `GET /api/trainer/courses/:courseId/builder`, `GET /api/trainer/courses/:courseId/learners`, `GET /api/trainer/courses/:courseId/learners/:learnerId/progress` |
| Cours formateur | `POST /api/courses`, `PUT /api/courses/:id`, `DELETE /api/courses/:id`, `PATCH /api/courses/:id/:status` |
| Modules | `POST /api/courses/:courseId/modules`, `PUT`/`DELETE /api/courses/modules/:moduleId`, `PATCH /api/courses/modules/:moduleId/status/:status` |
| Ressources | `POST /api/modules/:id/resources`, `POST /api/modules/:id/resources/upload`, `DELETE /api/modules/:id/resources/:resourceId` |
| Admin | `GET`/`POST /api/admin/users`, `PATCH /api/admin/users/:id`, `GET /api/admin/courses` |

Les mutations de module et de ressource vérifient la propriété du cours côté serveur. L’upload passe exclusivement par `FormData` avec les champs `file` et `order` ; le type MIME et la signature sont contrôlés par l’API. Le contrat complet, y compris les enveloppes de réponse, est documenté dans [Swagger/OpenAPI](../fondations_API_LMS/docs/swagger.js) et dans les [docs backend](../fondations_API_LMS/docs/).

## Plan de test et preuves

Checks reproductibles :

```bash
# Frontend
cd lms-frontend
npm run lint
npm run build

# Backend (conteneur API + Mongo requis)
cd ../fondations_API_LMS
npm test -- --runInBand
```

Matrice manuelle à vérifier avant livraison :

- visiteur : catalogue filtrable, détail après rechargement, cours introuvable, inscription refusée sans session ;
- apprenant : connexion, reprise, verrous calculés par le serveur, progression, 403 sur une route Admin ;
- formateur : création/modification de cours, statut, builder avec brouillons, lien et upload `FormData`, suppression, liste des inscrits et progression ;
- administrateur : users/courses réels, pas de faux succès ;
- états : chargement, liste vide, erreur serveur/réseau, validation de formulaire, 401/403 ;
- accessibilité/mobile : navigation clavier avec focus visible, mise en page à 390 px sans débordement horizontal.

Vérifications enregistrées le **30 novembre 2026** : `npm run lint` et `npm run build` propres (147 modules), 25 suites/276 tests backend réussis, spec OpenAPI valide, replay API réel (401/403, builder, mutations, upload multipart, nettoyage) et parcours navigateur formateur sans exception JavaScript. La signature visuelle exacte du frame Figma `node-id=1005-1521` reste à confirmer avec le designer.
