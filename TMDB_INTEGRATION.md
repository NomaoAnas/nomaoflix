# Configuration de l'API TMDB pour NomaoFlix

## Vue d'ensemble

NomaoFlix utilise l'API The Movie Database (TMDB) pour récupérer des informations sur les films et séries TV. Cette intégration remplace les données mockées par de vraies données de films et séries.

## Configuration

### 1. Obtenir une clé API TMDB

1. Créez un compte gratuit sur [themoviedb.org](https://www.themoviedb.org/)
2. Allez dans **Paramètres** > **API**
3. Demandez une clé API (gratuite pour un usage non commercial)
4. Copiez votre clé API

### 2. Configuration du projet

1. Créez un fichier `.env` à la racine du projet si il n'existe pas
2. Ajoutez votre clé API :
```env
VITE_TMDB_API_KEY=votre_cle_api_ici
```

3. Redémarrez votre serveur de développement :
```bash
npm run dev
```

## Fonctionnalités implémentées

### Services TMDB

Le fichier `src/services/tmdbService.ts` fournit :

- **Films populaires** : `getPopularMovies()`
- **Séries populaires** : `getPopularTVShows()`
- **Films en cours** : `getNowPlayingMovies()`
- **Films les mieux notés** : `getTopRatedMovies()`
- **Séries les mieux notées** : `getTopRatedTVShows()`
- **Contenu tendance** : `getTrendingContent()`
- **Recherche** : `searchContent(query)`
- **Contenu par genre** : `getContentByGenre(genre)`
- **Détails du contenu** : `getContentDetails(id, type)`

### Pages mises à jour

1. **Index.tsx** - Page d'accueil avec contenu TMDB
2. **Movies.tsx** - Page des films avec recherche TMDB
3. **Series.tsx** - Page des séries avec recherche TMDB
4. **Search.tsx** - Recherche globale utilisant TMDB

## Fonctionnalités par page

### Page d'accueil (Index.tsx)

- Contenu vedette (trending)
- Films populaires
- Séries populaires  
- Contenu par genre (Action, Science-Fiction)
- État de chargement avec spinner

### Page Films (Movies.tsx)

- Onglets : Populaire, Nouveautés, Les mieux notés
- Recherche en temps réel
- Filtrage par genre
- Contenu par genre (Action, Thriller, Science-Fiction)

### Page Séries (Series.tsx)

- Onglets : Populaire, Tendance, Les mieux notées
- Recherche en temps réel
- Contenu par genre (Action, Drame, Comédie)

### Page Recherche (Search.tsx)

- Recherche globale (films et séries)
- Filtres par type (Tout, Films, Séries)
- Gestion des états vides
- Suggestions d'amélioration

## Types de données

### ContentItem

Interface unifiée pour les films et séries :

```typescript
interface ContentItem {
  id: string;
  tmdbId: number;
  title: string;
  overview: string;
  type: 'movie' | 'series';
  genres: string[];
  releaseDate: string;
  posterImage: string;
  backdropImage: string;
  isPremium: boolean;
  rating: number;
  duration?: number;
  seasons?: number;
  episodes?: number;
  languages: {
    audio: string[];
    subtitles: string[];
  };
  trailerUrl?: string;
  cast?: Array<{
    name: string;
    character: string;
    profileImage?: string;
  }>;
  director?: string;
  originalLanguage: string;
  popularity: number;
}
```

## Gestion des erreurs

- Fallback sur données vides en cas d'erreur API
- Messages d'erreur dans la console pour le debugging
- États de chargement appropriés
- Gestion des timeouts et erreurs réseau

## Images

- Images d'affiches : 500px de largeur
- Images de fond : 1280px de largeur
- Fallback sur images placeholder si pas d'image disponible

## Mise en cache

- Genres mis en cache au niveau du service
- Pas de mise en cache côté client pour les données (sera ajouté plus tard)

## Prochaines étapes

1. Ajouter React Query pour la mise en cache
2. Implémenter la pagination
3. Ajouter plus de filtres (année, note, etc.)
4. Intégrer les bandes-annonces YouTube
5. Ajouter les détails complets (casting, crew, etc.)

## Notes importantes

- L'API TMDB a une limite de 1000 requêtes par jour pour les comptes gratuits
- Les genres sont mappés en français
- Le contenu "Premium" est simulé aléatoirement (30% du contenu)
- Les langues audio/sous-titres sont simulées

## Dépannage

### Erreur "Cannot find API key"
- Vérifiez que votre fichier `.env` est à la racine du projet
- Vérifiez que la variable commence par `VITE_`
- Redémarrez le serveur de développement

### Pas de données affichées
- Vérifiez la console pour les erreurs API
- Vérifiez que votre clé API est valide
- Vérifiez votre connexion internet

### Images ne se chargent pas
- Les URLs d'images TMDB peuvent être bloquées par certains bloqueurs de publicité
- Vérifiez la console réseau pour les erreurs 404
