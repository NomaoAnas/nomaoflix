# NomaoFlix : développement

## Démarrage

### Prérequis

- Node.js **22.13 ou plus récent** (requis par Expo SDK 58)
- Une clé d'API TMDB gratuite : <https://www.themoviedb.org/settings/api>

### Site web

```bash
npm install
```

Créez un fichier `.env` à la racine (il est ignoré par Git) :

```env
VITE_TMDB_API_KEY=votre_clé_tmdb
```

```bash
npm run dev      # http://localhost:8080
npm run build    # build de production dans dist/
```

En production (Vercel), la clé se définit dans les variables d'environnement du projet.

### Application mobile

```bash
cd mobile
npm install
cp .env.example .env   # puis renseignez EXPO_PUBLIC_TMDB_API_KEY
npm start
```

Ensuite, scannez le QR code avec l'application **Expo Go** (Android ou iOS), ou appuyez sur `a` (émulateur Android), `i` (simulateur iOS) ou `w` (navigateur).

Autres commandes utiles, à lancer dans `mobile/` :

```bash
npm run typecheck   # vérification TypeScript
npm run lint        # ESLint (configuration Expo)
npx expo-doctor     # vérifie la compatibilité des dépendances
```

> La clé `EXPO_PUBLIC_TMDB_API_KEY` est intégrée au code de l'application compilée : c'est normal pour une clé TMDB en lecture seule, mais n'y mettez jamais de secret.

## Structure du projet

```
nomaoflix/
├── src/                    # Site web
│   ├── components/         # Navbar, cartes, carrousels, lecteur…
│   ├── pages/              # Accueil, Films, Séries, Fiche, Connexion, Inscription…
│   └── services/           # Client TMDB et configuration
├── mobile/                 # Application React Native (Expo)
│   └── src/
│       ├── app/            # Écrans (Expo Router) : (tabs)/ et [type]/[id]
│       ├── components/     # PosterCard, ContentRow, Catalog…
│       └── lib/            # Client TMDB, thème, hook useAsync
├── screenshots/       # Captures d'écran de ce README
└── public/                 # Images statiques du site
```

