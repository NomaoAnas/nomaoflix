// Configuration pour l'API TMDB
// Remplacez 'YOUR_TMDB_API_KEY_HERE' par votre vraie clé API TMDB
// Vous pouvez obtenir votre clé API sur https://www.themoviedb.org/settings/api

export const TMDB_CONFIG = {
  API_KEY: import.meta.env.VITE_TMDB_API_KEY || 'YOUR_TMDB_API_KEY_HERE',
  BASE_URL: 'https://api.themoviedb.org/3',
  IMAGE_BASE_URL: 'https://image.tmdb.org/t/p/w500',
  BACKDROP_BASE_URL: 'https://image.tmdb.org/t/p/w1280',
  LANGUAGE: 'fr-FR',
  REGION: 'FR'
};

// Instructions pour configurer votre clé API :
// 1. Créez un compte sur https://www.themoviedb.org/
// 2. Allez dans les paramètres -> API
// 3. Demandez une clé API (c'est gratuit)
// 4. Créez un fichier .env à la racine du projet avec :
//    VITE_TMDB_API_KEY=votre_cle_api_ici
// 5. Redémarrez votre serveur de développement

export default TMDB_CONFIG;
