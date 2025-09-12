export const TMDB_CONFIG = {
  API_KEY: import.meta.env.VITE_TMDB_API_KEY || '4d222d80f08df3f2c714731dba31a44a',
  BASE_URL: 'https://api.themoviedb.org/3',
  IMAGE_BASE_URL: 'https://image.tmdb.org/t/p/w500',
  BACKDROP_BASE_URL: 'https://image.tmdb.org/t/p/w1280',
  LANGUAGE: 'fr-FR',
  REGION: 'FR'
};


export default TMDB_CONFIG;
