// Service pour intégrer l'API TMDB
// Documentation TMDB: https://developers.themoviedb.org/3

import { TMDB_CONFIG } from './tmdbConfig';

const TMDB_API_BASE_URL = TMDB_CONFIG.BASE_URL;
const TMDB_IMAGE_BASE_URL = TMDB_CONFIG.IMAGE_BASE_URL;
const TMDB_BACKDROP_BASE_URL = TMDB_CONFIG.BACKDROP_BASE_URL;

// Types pour les réponses TMDB
export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path?: string;
  backdrop_path?: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  runtime?: number;
  video?: boolean;
  popularity: number;
}

export interface TMDBTVShow {
  id: number;
  name: string;
  overview: string;
  poster_path?: string;
  backdrop_path?: string;
  first_air_date: string;
  vote_average: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  popularity: number;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBVideoResponse {
  id: number;
  results: TMDBVideo[];
}

export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  size: number;
}

export interface TMDBCreditsResponse {
  id: number;
  cast: TMDBCast[];
  crew: TMDBCrew[];
}

export interface TMDBCast {
  id: number;
  name: string;
  character: string;
  profile_path?: string;
  order: number;
}

export interface TMDBCrew {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path?: string;
}

export interface TMDBEpisode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date: string;
  runtime?: number;
  vote_average: number;
  still_path?: string;
}

export interface TMDBSeason {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  episode_count: number;
  air_date: string;
  poster_path?: string;
}

export interface TMDBSeasonDetails {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  episodes: TMDBEpisode[];
  air_date: string;
  poster_path?: string;
}

// Interface pour les épisodes dans l'application
export interface Episode {
  id: string;
  title: string;
  description: string;
  episodeNumber: number;
  seasonNumber: number;
  duration?: number;
  airDate: string;
  rating: number;
  thumbnail?: string;
}

export interface Season {
  id: string;
  name: string;
  seasonNumber: number;
  episodeCount: number;
  airDate: string;
  poster?: string;
  overview: string;
}

// Interface adaptée pour l'application
export interface ContentItem {
  id: string;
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
  seasonsData?: Season[]; // Informations détaillées sur les saisons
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
  tmdbId: number;
}

// Genres TMDB mappés
const TMDB_GENRES_MAP: { [key: number]: string } = {
  28: 'Action',
  12: 'Aventure',
  16: 'Animation',
  35: 'Comédie',
  80: 'Crime',
  99: 'Documentaire',
  18: 'Drame',
  10751: 'Famille',
  14: 'Fantastique',
  36: 'Histoire',
  27: 'Horreur',
  10402: 'Musique',
  9648: 'Mystère',
  10749: 'Romance',
  878: 'Science-Fiction',
  10770: 'Téléfilm',
  53: 'Thriller',
  10752: 'Guerre',
  37: 'Western',
  // TV Genres
  10759: 'Action & Adventure',
  10762: 'Enfants',
  10763: 'Actualités',
  10764: 'Télé-réalité',
  10765: 'Science-Fiction & Fantastique',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'Guerre & Politique'
};

// Langues disponibles
const AVAILABLE_LANGUAGES = ['Français', 'Anglais', 'Espagnol', 'Allemand', 'Italien'];
const AVAILABLE_SUBTITLES = ['Français', 'Anglais', 'Espagnol', 'Allemand', 'Italien', 'Arabe'];

class TMDBService {
  private apiKey: string;
  private genresCache: { movies: TMDBGenre[]; tv: TMDBGenre[] } = { movies: [], tv: [] };
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout = 5 * 60 * 1000; // 5 minutes
  private genresInitialized: Promise<void>;

  constructor() {
    this.apiKey = TMDB_CONFIG.API_KEY;
    this.genresInitialized = this.initializeGenres();
  }

  private getCachedData(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  private setCachedData(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private async initializeGenres(): Promise<void> {
    try {
      const [moviesResponse, tvResponse] = await Promise.all([
        fetch(`${TMDB_API_BASE_URL}/genre/movie/list?api_key=${this.apiKey}&language=fr-FR`),
        fetch(`${TMDB_API_BASE_URL}/genre/tv/list?api_key=${this.apiKey}&language=fr-FR`)
      ]);

      if (moviesResponse.ok && tvResponse.ok) {
        const moviesData = await moviesResponse.json();
        const tvData = await tvResponse.json();
        
        this.genresCache.movies = moviesData.genres || [];
        this.genresCache.tv = tvData.genres || [];
      }
    } catch (error) {
      console.error('Erreur lors du chargement des genres:', error);
      // En cas d'erreur, initialiser avec des tableaux vides pour éviter les erreurs undefined
      this.genresCache.movies = [];
      this.genresCache.tv = [];
    }
  }

  private getFullImageUrl(path?: string, size: 'poster' | 'backdrop' = 'poster'): string {
    if (!path) {
      return size === 'poster' 
        ? 'https://via.placeholder.com/500x750?text=Pas+d\'image'
        : 'https://via.placeholder.com/1280x720?text=Pas+d\'image';
    }
    
    const baseUrl = size === 'poster' ? TMDB_IMAGE_BASE_URL : TMDB_BACKDROP_BASE_URL;
    return `${baseUrl}${path}`;
  }

  private mapGenreIds(genreIds: number[], type: 'movie' | 'tv'): string[] {
    if (!genreIds || !Array.isArray(genreIds)) {
      return [];
    }
    
    const genresArray = type === 'movie' ? this.genresCache.movies : this.genresCache.tv;
    
    return genreIds.map(id => {
      // Si le cache n'est pas encore chargé, utiliser le mapping statique
      if (!genresArray || genresArray.length === 0) {
        return TMDB_GENRES_MAP[id] || 'Autre';
      }
      
      const genre = genresArray.find(g => g.id === id);
      return genre ? genre.name : TMDB_GENRES_MAP[id] || 'Autre';
    });
  }

  private convertTMDBMovieToContentItem(movie: TMDBMovie, trailerUrl?: string): ContentItem {
    return {
      id: `movie-${movie.id}`,
      tmdbId: movie.id,
      title: movie.title,
      overview: movie.overview || 'Aucune description disponible.',
      type: 'movie',
      genres: this.mapGenreIds(movie.genre_ids, 'movie'),
      releaseDate: movie.release_date || '',
      posterImage: this.getFullImageUrl(movie.poster_path, 'poster'),
      backdropImage: this.getFullImageUrl(movie.backdrop_path, 'backdrop'),
      isPremium: Math.random() > 0.7, // 30% premium pour la démo
      rating: Math.round(movie.vote_average * 10) / 10,
      duration: movie.runtime,
      languages: {
        audio: AVAILABLE_LANGUAGES,
        subtitles: AVAILABLE_SUBTITLES
      },
      trailerUrl,
      originalLanguage: movie.original_language,
      popularity: movie.popularity
    };
  }

  private convertTMDBTVToContentItem(tvShow: TMDBTVShow, trailerUrl?: string): ContentItem {
    return {
      id: `series-${tvShow.id}`,
      tmdbId: tvShow.id,
      title: tvShow.name,
      overview: tvShow.overview || 'Aucune description disponible.',
      type: 'series',
      genres: this.mapGenreIds(tvShow.genre_ids, 'tv'),
      releaseDate: tvShow.first_air_date || '',
      posterImage: this.getFullImageUrl(tvShow.poster_path, 'poster'),
      backdropImage: this.getFullImageUrl(tvShow.backdrop_path, 'backdrop'),
      isPremium: Math.random() > 0.7, // 30% premium pour la démo
      rating: Math.round(tvShow.vote_average * 10) / 10,
      seasons: tvShow.number_of_seasons,
      episodes: tvShow.number_of_episodes,
      languages: {
        audio: AVAILABLE_LANGUAGES,
        subtitles: AVAILABLE_SUBTITLES
      },
      trailerUrl,
      originalLanguage: tvShow.original_language,
      popularity: tvShow.popularity
    };
  }

  // Récupérer les films populaires
  async getPopularMovies(page: number = 1): Promise<ContentItem[]> {
    const cacheKey = `popular_movies_${page}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/movie/popular?api_key=${this.apiKey}&language=fr-FR&page=${page}&region=FR`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const movies = data.results || [];
      
      // Récupérer les bandes-annonces pour chaque film
      const moviesWithTrailers = await Promise.all(
        movies.map(async (movie: TMDBMovie) => {
          const trailerUrl = await this.getTrailerUrl(movie.id, 'movie');
          return this.convertTMDBMovieToContentItem(movie, trailerUrl);
        })
      );

      this.setCachedData(cacheKey, moviesWithTrailers);
      return moviesWithTrailers;
    } catch (error) {
      console.error('Erreur lors de la récupération des films populaires:', error);
      return [];
    }
  }

  // Récupérer les séries populaires
  async getPopularTVShows(page: number = 1): Promise<ContentItem[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/tv/popular?api_key=${this.apiKey}&language=fr-FR&page=${page}`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const tvShows = data.results || [];
      
      // Récupérer les bandes-annonces pour chaque série
      const tvShowsWithTrailers = await Promise.all(
        tvShows.map(async (tvShow: TMDBTVShow) => {
          const trailerUrl = await this.getTrailerUrl(tvShow.id, 'tv');
          return this.convertTMDBTVToContentItem(tvShow, trailerUrl);
        })
      );

      return tvShowsWithTrailers;
    } catch (error) {
      console.error('Erreur lors de la récupération des séries populaires:', error);
      return [];
    }
  }

  // Récupérer les derniers films
  async getNowPlayingMovies(page: number = 1): Promise<ContentItem[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/movie/now_playing?api_key=${this.apiKey}&language=fr-FR&page=${page}&region=FR`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const movies = data.results || [];
      
      const moviesWithTrailers = await Promise.all(
        movies.map(async (movie: TMDBMovie) => {
          const trailerUrl = await this.getTrailerUrl(movie.id, 'movie');
          return this.convertTMDBMovieToContentItem(movie, trailerUrl);
        })
      );

      return moviesWithTrailers;
    } catch (error) {
      console.error('Erreur lors de la récupération des films en cours:', error);
      return [];
    }
  }

  // Récupérer les films les mieux notés
  async getTopRatedMovies(page: number = 1): Promise<ContentItem[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/movie/top_rated?api_key=${this.apiKey}&language=fr-FR&page=${page}&region=FR`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const movies = data.results || [];
      
      const moviesWithTrailers = await Promise.all(
        movies.map(async (movie: TMDBMovie) => {
          const trailerUrl = await this.getTrailerUrl(movie.id, 'movie');
          return this.convertTMDBMovieToContentItem(movie, trailerUrl);
        })
      );

      return moviesWithTrailers;
    } catch (error) {
      console.error('Erreur lors de la récupération des films les mieux notés:', error);
      return [];
    }
  }

  // Récupérer les séries les mieux notées
  async getTopRatedTVShows(page: number = 1): Promise<ContentItem[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/tv/top_rated?api_key=${this.apiKey}&language=fr-FR&page=${page}`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const tvShows = data.results || [];
      
      const tvShowsWithTrailers = await Promise.all(
        tvShows.map(async (tvShow: TMDBTVShow) => {
          const trailerUrl = await this.getTrailerUrl(tvShow.id, 'tv');
          return this.convertTMDBTVToContentItem(tvShow, trailerUrl);
        })
      );

      return tvShowsWithTrailers;
    } catch (error) {
      console.error('Erreur lors de la récupération des séries les mieux notées:', error);
      return [];
    }
  }

  // Récupérer le contenu par genre
  async getContentByGenre(genreId: number, type: 'movie' | 'tv', page: number = 1): Promise<ContentItem[]> {
    try {
      const endpoint = type === 'movie' ? 'movie' : 'tv';
      const response = await fetch(
        `${TMDB_API_BASE_URL}/discover/${endpoint}?api_key=${this.apiKey}&language=fr-FR&page=${page}&with_genres=${genreId}&sort_by=popularity.desc`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const results = data.results || [];
      
      const contentWithTrailers = await Promise.all(
        results.map(async (item: TMDBMovie | TMDBTVShow) => {
          const trailerUrl = await this.getTrailerUrl(item.id, type);
          if (type === 'movie') {
            return this.convertTMDBMovieToContentItem(item as TMDBMovie, trailerUrl);
          } else {
            return this.convertTMDBTVToContentItem(item as TMDBTVShow, trailerUrl);
          }
        })
      );

      return contentWithTrailers;
    } catch (error) {
      console.error(`Erreur lors de la récupération du contenu par genre:`, error);
      return [];
    }
  }

  // Rechercher du contenu
  async searchContent(query: string, page: number = 1): Promise<ContentItem[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/search/multi?api_key=${this.apiKey}&language=fr-FR&page=${page}&query=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const results = data.results || [];
      
      const searchResults = await Promise.all(
        results
          .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
          .map(async (item: any) => {
            const trailerUrl = await this.getTrailerUrl(item.id, item.media_type);
            if (item.media_type === 'movie') {
              return this.convertTMDBMovieToContentItem(item as TMDBMovie, trailerUrl);
            } else {
              return this.convertTMDBTVToContentItem(item as TMDBTVShow, trailerUrl);
            }
          })
      );

      return searchResults;
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      return [];
    }
  }

  // Récupérer les détails d'un film ou d'une série
  async getContentDetails(id: number, type: 'movie' | 'tv'): Promise<ContentItem | null> {
    try {
      // S'assurer que les genres sont initialisés avant de continuer
      await this.genresInitialized;
      
      const endpoint = type === 'movie' ? 'movie' : 'tv';
      const response = await fetch(
        `${TMDB_API_BASE_URL}/${endpoint}/${id}?api_key=${this.apiKey}&language=fr-FR&append_to_response=credits,videos`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      
      // Récupérer la bande-annonce
      const trailerUrl = await this.getTrailerUrl(id, type);
      
      let contentItem: ContentItem;
      
      if (type === 'movie') {
        contentItem = this.convertTMDBMovieToContentItem(data, trailerUrl);
        contentItem.duration = data.runtime;
      } else {
        contentItem = this.convertTMDBTVToContentItem(data, trailerUrl);
        contentItem.seasons = data.number_of_seasons;
        contentItem.episodes = data.number_of_episodes;
        
        // Récupérer les informations détaillées des saisons
        const seasonsData = await this.getSeriesSeasons(id);
        contentItem.seasonsData = seasonsData;
      }

      // Ajouter les informations de casting
      if (data.credits) {
        contentItem.cast = data.credits.cast?.slice(0, 10).map((actor: TMDBCast) => ({
          name: actor.name,
          character: actor.character,
          profileImage: this.getFullImageUrl(actor.profile_path, 'poster')
        })) || [];

        // Récupérer le réalisateur
        const director = data.credits.crew?.find((member: TMDBCrew) => member.job === 'Director');
        if (director) {
          contentItem.director = director.name;
        }
      }

      return contentItem;
    } catch (error) {
      console.error('Erreur lors de la récupération des détails:', error);
      return null;
    }
  }

  // Récupérer l'URL de la bande-annonce
  async getTrailerUrl(id: number, type: 'movie' | 'tv'): Promise<string | undefined> {
    try {
      const endpoint = type === 'movie' ? 'movie' : 'tv';
      
      // Essayer d'abord avec la langue française
      let response = await fetch(
        `${TMDB_API_BASE_URL}/${endpoint}/${id}/videos?api_key=${this.apiKey}&language=fr-FR`
      );

      if (!response.ok) {
        return undefined;
      }

      let data: TMDBVideoResponse = await response.json();
      
      // Chercher une bande-annonce YouTube en français
      let trailer = data.results.find(
        video => video.site === 'YouTube' && 
                (video.type === 'Trailer' || video.type === 'Teaser')
      );

      // Si aucune bande-annonce trouvée en français, essayer en anglais
      if (!trailer) {
        response = await fetch(
          `${TMDB_API_BASE_URL}/${endpoint}/${id}/videos?api_key=${this.apiKey}&language=en-US`
        );

        if (response.ok) {
          data = await response.json();
          trailer = data.results.find(
            video => video.site === 'YouTube' && 
                    (video.type === 'Trailer' || video.type === 'Teaser')
          );
        }
      }

      if (trailer) {
        const trailerUrl = `https://www.youtube.com/watch?v=${trailer.key}`;
        console.log('Trailer trouvé:', trailerUrl); // Debug log
        return trailerUrl;
      }

      console.log('Aucune bande-annonce trouvée pour:', id, type); // Debug log
      return undefined;
    } catch (error) {
      console.error('Erreur lors de la récupération de la bande-annonce:', error);
      return undefined;
    }
  }

  // Récupérer le contenu tendance
  async getTrendingContent(timeWindow: 'day' | 'week' = 'week', page: number = 1): Promise<ContentItem[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/trending/all/${timeWindow}?api_key=${this.apiKey}&language=fr-FR&page=${page}`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      const results = data.results || [];
      
      const trendingContent = await Promise.all(
        results
          .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
          .map(async (item: any) => {
            const trailerUrl = await this.getTrailerUrl(item.id, item.media_type);
            if (item.media_type === 'movie') {
              return this.convertTMDBMovieToContentItem(item as TMDBMovie, trailerUrl);
            } else {
              return this.convertTMDBTVToContentItem(item as TMDBTVShow, trailerUrl);
            }
          })
      );

      return trendingContent;
    } catch (error) {
      console.error('Erreur lors de la récupération du contenu tendance:', error);
      return [];
    }
  }

  // Récupérer les genres
  async getGenres(type: 'movie' | 'tv' = 'movie'): Promise<TMDBGenre[]> {
    return type === 'movie' ? this.genresCache.movies : this.genresCache.tv;
  }

  // Récupérer les saisons d'une série
  async getSeriesSeasons(seriesId: number): Promise<Season[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/tv/${seriesId}?api_key=${this.apiKey}&language=fr-FR`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data = await response.json();
      
      return data.seasons?.map((season: TMDBSeason) => ({
        id: `season-${season.id}`,
        name: season.name,
        seasonNumber: season.season_number,
        episodeCount: season.episode_count,
        airDate: season.air_date || '',
        poster: this.getFullImageUrl(season.poster_path, 'poster'),
        overview: season.overview || ''
      })) || [];
    } catch (error) {
      console.error('Erreur lors de la récupération des saisons:', error);
      return [];
    }
  }

  // Récupérer les épisodes d'une saison
  async getSeasonEpisodes(seriesId: number, seasonNumber: number): Promise<Episode[]> {
    try {
      const response = await fetch(
        `${TMDB_API_BASE_URL}/tv/${seriesId}/season/${seasonNumber}?api_key=${this.apiKey}&language=fr-FR`
      );

      if (!response.ok) {
        throw new Error(`Erreur API TMDB: ${response.status}`);
      }

      const data: TMDBSeasonDetails = await response.json();
      
      return data.episodes?.map((episode: TMDBEpisode) => ({
        id: `episode-${episode.id}`,
        title: episode.name,
        description: episode.overview || 'Aucune description disponible.',
        episodeNumber: episode.episode_number,
        seasonNumber: episode.season_number,
        duration: episode.runtime,
        airDate: episode.air_date || '',
        rating: Math.round(episode.vote_average * 10) / 10,
        thumbnail: this.getFullImageUrl(episode.still_path, 'backdrop')
      })) || [];
    } catch (error) {
      console.error('Erreur lors de la récupération des épisodes:', error);
      return [];
    }
  }
}

// Instance singleton du service TMDB
export const tmdbService = new TMDBService();

// Fonctions d'aide pour la compatibilité avec le code existant
export const getPopularMovies = (page?: number) => tmdbService.getPopularMovies(page);
export const getPopularTVShows = (page?: number) => tmdbService.getPopularTVShows(page);
export const getNowPlayingMovies = (page?: number) => tmdbService.getNowPlayingMovies(page);
export const getTopRatedMovies = (page?: number) => tmdbService.getTopRatedMovies(page);
export const getTopRatedTVShows = (page?: number) => tmdbService.getTopRatedTVShows(page);
export const getContentByGenreId = (genreId: number, type: 'movie' | 'tv', page?: number) => 
  tmdbService.getContentByGenre(genreId, type, page);
export const searchContent = (query: string, page?: number) => tmdbService.searchContent(query, page);
export const getContentDetails = (id: number, type: 'movie' | 'tv') => tmdbService.getContentDetails(id, type);
export const getTrendingContent = (timeWindow?: 'day' | 'week', page?: number) => 
  tmdbService.getTrendingContent(timeWindow, page);

// Exporter les nouvelles fonctions pour les épisodes et saisons
export const getSeriesSeasons = (seriesId: number) => tmdbService.getSeriesSeasons(seriesId);
export const getSeasonEpisodes = (seriesId: number, seasonNumber: number) => 
  tmdbService.getSeasonEpisodes(seriesId, seasonNumber);

// Obtenir le contenu vedette pour le hero banner
export const getFeaturedContent = async (): Promise<ContentItem | null> => {
  try {
    const trending = await getTrendingContent('week');
    return trending.length > 0 ? trending[0] : null;
  } catch (error) {
    console.error('Erreur lors de la récupération du contenu vedette:', error);
    return null;
  }
};

// Fonction pour obtenir du contenu par genre (par nom)
export const getContentByGenre = async (genreName: string): Promise<ContentItem[]> => {
  try {
    const movieGenres = await tmdbService.getGenres('movie');
    const tvGenres = await tmdbService.getGenres('tv');
    
    const movieGenre = movieGenres.find(g => g.name.toLowerCase() === genreName.toLowerCase());
    const tvGenre = tvGenres.find(g => g.name.toLowerCase() === genreName.toLowerCase());
    
    const results: ContentItem[] = [];
    
    if (movieGenre) {
      const movies = await tmdbService.getContentByGenre(movieGenre.id, 'movie');
      results.push(...movies);
    }
    
    if (tvGenre) {
      const tvShows = await tmdbService.getContentByGenre(tvGenre.id, 'tv');
      results.push(...tvShows);
    }
    
    // Mélanger et limiter les résultats
    return results.sort(() => 0.5 - Math.random()).slice(0, 20);
  } catch (error) {
    console.error('Erreur lors de la récupération du contenu par genre:', error);
    return [];
  }
};

export default tmdbService;
