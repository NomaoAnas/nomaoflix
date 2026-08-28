import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import ContentGrid from '@/components/ContentGrid';
import { GridSkeleton } from '@/components/LoadingSkeletons';
import { RowItem } from '@/components/ContentRow';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search as SearchIcon, X, SlidersHorizontal, Loader2, RotateCcw } from 'lucide-react';
import { ContentItem, tmdbService } from '@/services/tmdbService';
import { cn } from '@/lib/utils';

const TYPE_FILTERS = [
  { value: 'all', label: 'Tout' },
  { value: 'movie', label: 'Films' },
  { value: 'series', label: 'Séries' },
] as const;

const GENRE_OPTIONS = [
  'Action',
  'Aventure',
  'Animation',
  'Comédie',
  'Crime',
  'Drame',
  'Fantastique',
  'Horreur',
  'Romance',
  'Science-Fiction',
  'Thriller',
];

const YEAR_OPTIONS = Array.from({ length: 16 }, (_, i) => String(new Date().getFullYear() - i));

const RATING_OPTIONS = [
  { value: '8', label: '8 et plus' },
  { value: '7', label: '7 et plus' },
  { value: '6', label: '6 et plus' },
  { value: '5', label: '5 et plus' },
];

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Pertinence' },
  { value: 'rating', label: 'Mieux notés' },
  { value: 'release_date', label: 'Plus récents' },
  { value: 'title', label: 'Ordre alphabétique' },
];

const DEFAULT_FILTERS = {
  type: 'all',
  genre: 'all',
  year: 'all',
  rating: 'all',
  premium: 'all',
  sortBy: 'popularity',
};

const selectTriggerClass =
  'h-10 w-full rounded-full border-white/10 bg-white/[0.04] px-4 text-[13px] text-white/70 backdrop-blur-md transition-colors hover:border-white/20 focus:ring-0 focus:ring-offset-0 data-[placeholder]:text-white/40 sm:w-44';

const toRowItems = (items: ContentItem[]): RowItem[] =>
  items.map((item) => ({
    id: item.id,
    title: item.title,
    image: item.posterImage,
    type: item.type,
    isPremium: item.isPremium,
    rating: item.rating,
    releaseDate: item.releaseDate,
    genres: item.genres,
  }));

const Search: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ContentItem[]>([]);
  const [suggestions, setSuggestions] = useState<ContentItem[]>([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(true);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);

  useEffect(() => {
    setIsAuthenticated(localStorage.getItem('isAuthenticated') === 'true');
    setUserList(JSON.parse(localStorage.getItem('userList') || '[]'));
  }, []);

  // Suggestions affichées tant qu'aucune recherche n'est lancée
  const loadSuggestions = useCallback(async () => {
    setIsLoadingSuggestions(true);
    try {
      const [movies, shows, trending] = await Promise.all([
        tmdbService.getPopularMovies(1),
        tmdbService.getPopularTVShows(1),
        tmdbService.getTrendingContent('week', 1),
      ]);

      const pool = [...trending, ...movies, ...shows];
      const unique = pool.filter(
        (item, index, all) => all.findIndex((entry) => entry.id === item.id) === index
      );
      setSuggestions(unique.slice(0, 18));
    } catch (error) {
      console.error('Erreur lors du chargement des suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, []);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions]);

  // Reprise du paramètre `q` de l'URL
  useEffect(() => {
    const urlQuery = new URLSearchParams(location.search).get('q') || '';
    setQuery(urlQuery);
  }, [location.search]);

  // Recherche avec anti-rebond
  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timeoutId = setTimeout(async () => {
      try {
        const found = await tmdbService.searchContent(trimmed, 1);
        setResults(found);
      } catch (error) {
        console.error('Erreur lors de la recherche:', error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    const nextUrl = value.trim() ? `/search?q=${encodeURIComponent(value.trim())}` : '/search';
    window.history.replaceState(null, '', nextUrl);
  };

  const setFilter = (key: keyof typeof DEFAULT_FILTERS, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const activeFilterCount = useMemo(
    () =>
      Object.entries(filters).filter(
        ([key, value]) => value !== DEFAULT_FILTERS[key as keyof typeof DEFAULT_FILTERS]
      ).length,
    [filters]
  );

  // Filtrage et tri côté client
  const filteredResults = useMemo(() => {
    let list = [...results];

    if (filters.type !== 'all') list = list.filter((item) => item.type === filters.type);
    if (filters.genre !== 'all') list = list.filter((item) => item.genres.includes(filters.genre));
    if (filters.year !== 'all') {
      list = list.filter(
        (item) => new Date(item.releaseDate).getFullYear() === Number(filters.year)
      );
    }
    if (filters.rating !== 'all') {
      list = list.filter((item) => item.rating >= Number(filters.rating));
    }
    if (filters.premium !== 'all') {
      list = list.filter((item) => item.isPremium === (filters.premium === 'premium'));
    }

    switch (filters.sortBy) {
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'release_date':
        list.sort(
          (a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
        );
        break;
      case 'title':
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }

    return list;
  }, [results, filters]);

  const hasQuery = Boolean(query.trim());

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Zone de recherche */}
        <section className="relative overflow-hidden px-4 pb-8 pt-32 lg:pt-36">
          <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-flix-red/10 blur-[120px]" />

          <div className="relative mx-auto max-w-3xl text-center">
            <p className="eyebrow mb-3">Explorer le catalogue</p>
            <h1 className="mb-8 font-display text-3xl font-black tracking-tight text-white sm:text-5xl">
              Que voulez-vous regarder&nbsp;?
            </h1>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
              }}
            >
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-white/35" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Titre, genre, univers..."
                  autoFocus
                  className="h-14 w-full rounded-full border border-white/10 bg-white/[0.05] pl-14 pr-14 text-[15px] text-white placeholder:text-white/30 backdrop-blur-xl transition-all duration-300 focus:border-flix-red/40 focus:bg-white/[0.09] focus:outline-none sm:h-16 sm:text-base"
                />
                {isSearching ? (
                  <Loader2 className="absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-flix-red" />
                ) : (
                  query && (
                    <button
                      type="button"
                      onClick={() => handleQueryChange('')}
                      aria-label="Effacer la recherche"
                      className="absolute right-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )
                )}
              </div>
            </form>

            {/* Filtres rapides */}
            {hasQuery && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <div className="flex gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md">
                  {TYPE_FILTERS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setFilter('type', item.value)}
                      className={cn(
                        'rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-300',
                        filters.type === item.value
                          ? 'bg-white text-flix-black'
                          : 'text-white/50 hover:text-white'
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters((open) => !open)}
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium transition-all duration-300',
                    showFilters || activeFilterCount > 1
                      ? 'border-flix-red/50 bg-flix-red/15 text-white'
                      : 'border-white/10 bg-white/[0.03] text-white/50 hover:border-white/25 hover:text-white'
                  )}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filtres
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-flix-red px-1 text-[10px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Panneau de filtres avancés */}
        {hasQuery && (
          <div
            className={cn(
              'overflow-hidden transition-all duration-500 ease-out-expo',
              showFilters ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            )}
          >
            <div className="shell pb-6">
              <div className="surface flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center">
                <Select value={filters.genre} onValueChange={(value) => setFilter('genre', value)}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Genre" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-flix-surface">
                    <SelectItem value="all">Tous les genres</SelectItem>
                    {GENRE_OPTIONS.map((genre) => (
                      <SelectItem key={genre} value={genre}>
                        {genre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filters.year} onValueChange={(value) => setFilter('year', value)}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Année" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-flix-surface">
                    <SelectItem value="all">Toutes les années</SelectItem>
                    {YEAR_OPTIONS.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filters.rating} onValueChange={(value) => setFilter('rating', value)}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Note" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-flix-surface">
                    <SelectItem value="all">Toutes les notes</SelectItem>
                    {RATING_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.premium}
                  onValueChange={(value) => setFilter('premium', value)}
                >
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Accès" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-flix-surface">
                    <SelectItem value="all">Tous les accès</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                    <SelectItem value="free">Gratuit</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.sortBy} onValueChange={(value) => setFilter('sortBy', value)}>
                  <SelectTrigger className={selectTriggerClass}>
                    <SelectValue placeholder="Trier par" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-flix-surface">
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] text-white/45 transition-colors hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Réinitialiser
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Résultats */}
        <section className="shell pb-20">
          {hasQuery ? (
            <>
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h2 className="section-title truncate">Résultats pour « {query.trim()} »</h2>
                {!isSearching && (
                  <span className="shrink-0 text-[13px] text-white/35">
                    {filteredResults.length} titre{filteredResults.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {isSearching ? (
                <GridSkeleton count={12} />
              ) : (
                <ContentGrid
                  items={toRowItems(filteredResults)}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                  emptyTitle="Aucun résultat"
                  emptyDescription={
                    activeFilterCount > 0
                      ? 'Aucun titre ne correspond à ces filtres. Essayez de les assouplir.'
                      : `Rien ne correspond à « ${query.trim()} ». Vérifiez l'orthographe ou tentez un autre titre.`
                  }
                  emptyAction={
                    activeFilterCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => setFilters(DEFAULT_FILTERS)}
                        className="btn-ghost-glass"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Réinitialiser les filtres
                      </button>
                    ) : undefined
                  }
                />
              )}
            </>
          ) : (
            <>
              <div className="mb-6">
                <p className="eyebrow mb-1.5">Inspiration</p>
                <h2 className="section-title">Populaires en ce moment</h2>
              </div>

              {isLoadingSuggestions ? (
                <GridSkeleton count={12} />
              ) : (
                <ContentGrid
                  items={toRowItems(suggestions)}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                />
              )}
            </>
          )}
        </section>
      </main>

    </div>
  );
};

export default Search;
