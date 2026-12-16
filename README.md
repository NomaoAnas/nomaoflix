# NomaoFlix

Plateforme de streaming de démonstration : catalogue de films et de séries alimenté par l'API [TMDB](https://www.themoviedb.org/), disponible en **site web** (React + Vite) et en **application mobile** (React Native + Expo).

Projet personnel, conçu et développé par **Hamissou Nomao Anas** · Site en ligne : [nomaoflix.vercel.app](https://nomaoflix.vercel.app)

## Aperçu

### Site web

**Accueil**

![Page d'accueil du site](docs/screenshots/web-accueil.png)

**Recherche** (films et séries pour « Rook »)

![Résultats de recherche pour « Rook »](docs/screenshots/web-recherche.png)

**Connexion**

![Page de connexion](docs/screenshots/web-connexion.png)

### Application mobile (Expo)

| Accueil | Films | Fiche | Recherche |
| --- | --- | --- | --- |
| <img src="docs/screenshots/app-accueil.png" alt="Accueil de l'application" width="200"> | <img src="docs/screenshots/app-films.png" alt="Catalogue des films dans l'application" width="200"> | <img src="docs/screenshots/app-detail.png" alt="Fiche d'un film dans l'application" width="200"> | <img src="docs/screenshots/app-recherche.png" alt="Recherche dans l'application" width="200"> |

## Fonctionnalités

**Site web**
- Accueil avec film à l'affiche, Top 10 et rangées par catégorie
- Catalogues Films et Séries avec tri (populaires, nouveautés, mieux notés) et filtres par genre
- Fiche détaillée : synopsis, distribution, bande-annonce, note personnelle
- Recherche, « Ma liste », profil, offre Premium et paiement simulé
- Connexion et inscription simulées (stockage local, pas de serveur)
- Interface responsive, du mobile au grand écran

**Application mobile**
- Onglets Accueil, Films, Séries et Recherche
- Fiche détaillée avec genres, durée, synopsis et distribution
- Même identité visuelle que le site (couleurs, typographie, cartes)
- Fonctionne sur iOS, Android et en version web via Expo

## Stack technique

| | Site web | Application mobile |
| --- | --- | --- |
| Framework | React 18, Vite 5, TypeScript | React Native, Expo SDK 58, TypeScript |
| Navigation | React Router | Expo Router (onglets + pile) |
| Interface | Tailwind CSS, shadcn/ui, Radix UI | StyleSheet, expo-image, expo-linear-gradient |
| Données | API TMDB (`fetch`), TanStack Query | API TMDB (`fetch`) |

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
├── docs/screenshots/       # Captures d'écran de ce README
└── public/                 # Images statiques du site
```

## Crédits

Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB. Les affiches, images et informations sur les films appartiennent à leurs ayants droit respectifs.

Projet réalisé à des fins pédagogiques : la lecture vidéo, les comptes et les paiements sont simulés.

## Auteur

**Hamissou Nomao Anas** · [LinkedIn](https://www.linkedin.com/in/hamissou-anas) · [GitHub](https://github.com/NomaoAnas) · [Site personnel](https://nomao.vercel.app)
