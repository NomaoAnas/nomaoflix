/**
 * Client TMDB minimal pour l'application mobile.
 * La clé est lue depuis EXPO_PUBLIC_TMDB_API_KEY (fichier mobile/.env, jamais commité).
 */
const API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY ?? '';
const BASE_URL = 'https://api.themoviedb.org/3';
const LANGUAGE = 'fr-FR';
const REGION = 'FR';

export type MediaType = 'movie' | 'tv';

export interface Media {
  id: number;
  type: MediaType;
  title: string;
  overview: string;
  poster: string | null;
  backdrop: string | null;
  rating: number;
  year: string;
}

export interface MediaDetails extends Media {
  genres: string[];
  runtime: string | null;
  tagline: string;
  cast: { id: number; name: string; character: string; photo: string | null }[];
}

export const hasApiKey = API_KEY.length > 0;

export const imageUrl = (path: string | null | undefined, size: 'w342' | 'w500' | 'w780' | 'w1280' = 'w500') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;

async function request<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  if (!hasApiKey) throw new Error('Clé TMDB manquante : définissez EXPO_PUBLIC_TMDB_API_KEY dans mobile/.env');
  const query = new URLSearchParams({ api_key: API_KEY, language: LANGUAGE, ...Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, String(v)])
  ) });
  const res = await fetch(`${BASE_URL}${path}?${query}`);
  if (!res.ok) throw new Error(`TMDB ${res.status} sur ${path}`);
  return res.json() as Promise<T>;
}

type Raw = Record<string, any>;

const toMedia = (raw: Raw, fallbackType?: MediaType): Media => {
  const type: MediaType = raw.media_type === 'tv' || raw.media_type === 'movie' ? raw.media_type : fallbackType ?? 'movie';
  const date: string = raw.release_date ?? raw.first_air_date ?? '';
  return {
    id: raw.id,
    type,
    title: raw.title ?? raw.name ?? 'Sans titre',
    overview: raw.overview ?? '',
    poster: imageUrl(raw.poster_path, 'w342'),
    backdrop: imageUrl(raw.backdrop_path, 'w1280'),
    rating: Math.round((raw.vote_average ?? 0) * 10) / 10,
    year: date.slice(0, 4),
  };
};

const list = async (path: string, type?: MediaType, params: Record<string, string | number> = {}) => {
  const data = await request<{ results: Raw[] }>(path, params);
  return data.results
    .filter((r) => r.media_type !== 'person' && r.poster_path)
    .map((r) => toMedia(r, type));
};

export const tmdb = {
  trending: () => list('/trending/all/week'),
  popularMovies: (page = 1) => list('/movie/popular', 'movie', { page, region: REGION }),
  nowPlaying: () => list('/movie/now_playing', 'movie', { region: REGION }),
  topRatedMovies: (page = 1) => list('/movie/top_rated', 'movie', { page, region: REGION }),
  popularSeries: (page = 1) => list('/tv/popular', 'tv', { page }),
  topRatedSeries: (page = 1) => list('/tv/top_rated', 'tv', { page }),
  search: (query: string) => list('/search/multi', undefined, { query }),

  async details(type: MediaType, id: number): Promise<MediaDetails> {
    const raw = await request<Raw>(`/${type}/${id}`, { append_to_response: 'credits' });
    const minutes: number | undefined = raw.runtime ?? raw.episode_run_time?.[0];
    return {
      ...toMedia(raw, type),
      genres: (raw.genres ?? []).map((g: Raw) => g.name),
      runtime: minutes ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}` : null,
      tagline: raw.tagline ?? '',
      cast: (raw.credits?.cast ?? []).slice(0, 12).map((c: Raw) => ({
        id: c.id,
        name: c.name,
        character: c.character ?? '',
        photo: imageUrl(c.profile_path, 'w342'),
      })),
    };
  },
};
