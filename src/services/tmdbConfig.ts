export const TMDB_CONFIG = {
  // La clé vient uniquement de l'environnement (.env en local, variables Vercel en production)
  API_KEY: import.meta.env.VITE_TMDB_API_KEY || '',
  BASE_URL: 'https://api.themoviedb.org/3',
  IMAGE_BASE_URL: 'https://image.tmdb.org/t/p/w500',
  BACKDROP_BASE_URL: 'https://image.tmdb.org/t/p/w1280',
  LANGUAGE: 'fr-FR',
  REGION: 'FR'
};


export default TMDB_CONFIG;
