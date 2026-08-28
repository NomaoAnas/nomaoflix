import React, { useEffect, useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import ContentGrid from '@/components/ContentGrid';
import ContentRow, { RowItem } from '@/components/ContentRow';
import { GridSkeleton } from '@/components/LoadingSkeletons';
import { Search, Loader2, X, Tv } from 'lucide-react';
import {
  ContentItem,
  getContentByGenre,
  getPopularTVShows,
  getTopRatedTVShows,
  getTrendingContent,
  searchContent,
} from '@/services/tmdbService';
import { cn } from '@/lib/utils';

const TABS = [
  { value: 'populaire', label: 'Populaires' },
  { value: 'tendance', label: 'Tendances' },
  { value: 'topnotes', label: 'Les mieux notées' },
] as const;

const GENRES = ['Tous', 'Drame', 'Comédie', 'Action & Adventure', 'Science-Fiction & Fantastique', 'Crime', 'Animation'];

type TabValue = (typeof TABS)[number]['value'];

const toRowItems = (items: ContentItem[]): RowItem[] =>
  items.map((item) => ({
    id: item.id,
    title: item.title,
    image: item.posterImage,
    type: item.type,
    isPremium: item.isPremium,
    trailerUrl: item.trailerUrl,
    rating: item.rating,
    releaseDate: item.releaseDate,
    genres: item.genres,
  }));

const Series = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);

  const [popular, setPopular] = useState<ContentItem[]>([]);
  const [topRated, setTopRated] = useState<ContentItem[]>([]);
  const [trending, setTrending] = useState<ContentItem[]>([]);
  const [genreCache, setGenreCache] = useState<Record<string, ContentItem[]>>({});

  const [tab, setTab] = useState<TabValue>('populaire');
  const [genre, setGenre] = useState('Tous');
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ContentItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isGenreLoading, setIsGenreLoading] = useState(false);

  useEffect(() => {
    setIsAuthenticated(localStorage.getItem('isAuthenticated') === 'true');
    setUserList(JSON.parse(localStorage.getItem('userList') || '[]'));
  }, []);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [popularItems, top, trend] = await Promise.all([
          getPopularTVShows(1),
          getTopRatedTVShows(1),
          getTrendingContent('week'),
        ]);
        setPopular(popularItems);
        setTopRated(top);
        setTrending(trend.filter((item) => item.type === 'series'));
      } catch (error) {
        console.error('Erreur lors du chargement des séries:', error);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  // Chargement à la demande d'un genre
  useEffect(() => {
    if (genre === 'Tous' || genreCache[genre]) return;

    let cancelled = false;
    const load = async () => {
      setIsGenreLoading(true);
      try {
        const items = await getContentByGenre(genre);
        if (!cancelled) {
          setGenreCache((cache) => ({
            ...cache,
            [genre]: items.filter((item) => item.type === 'series'),
          }));
        }
      } catch (error) {
        console.error('Erreur lors du chargement du genre:', error);
      } finally {
        if (!cancelled) setIsGenreLoading(false);
      }
    };
    load();

    return () => {
      cancelled = true;
    };
  }, [genre, genreCache]);

  // Recherche avec anti-rebond
  useEffect(() => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const timeoutId = setTimeout(async () => {
      try {
        const results = await searchContent(query.trim());
        setSearchResults(results.filter((item) => item.type === 'series'));
      } catch (error) {
        console.error('Erreur lors de la recherche:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 450);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const baseItems = useMemo(() => {
    if (tab === 'tendance') return trending;
    if (tab === 'topnotes') return topRated;
    return popular;
  }, [tab, popular, topRated, trending]);

  const displayedItems = useMemo(() => {
    if (query.trim()) return searchResults;
    if (genre !== 'Tous') return genreCache[genre] || [];
    return baseItems;
  }, [query, searchResults, genre, genreCache, baseItems]);

  const isFiltering = Boolean(query.trim()) || genre !== 'Tous';
  const busy = isSearching || isGenreLoading;

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <PageHero
          eyebrow="Catalogue"
          title="Séries"
          description="Des sagas à dévorer, saison après saison. Suivez vos séries préférées et découvrez la prochaine obsession."
          backdrop={popular[0]?.backdropImage}
          aside={
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-flix-red/15 text-flix-red">
                <Tv className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-2xl font-black leading-none text-white">
                  {popular.length + topRated.length + trending.length}+
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-white/40">
                  Séries disponibles
                </p>
              </div>
            </div>
          }
        >
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une série..."
              className="h-12 w-full rounded-full border border-white/10 bg-white/[0.05] pl-11 pr-11 text-sm text-white placeholder:text-white/35 backdrop-blur-xl transition-all duration-300 focus:border-white/25 focus:bg-white/[0.09] focus:outline-none"
            />
            {isSearching ? (
              <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-flix-red" />
            ) : (
              query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Effacer"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )
            )}
          </div>

          {!query.trim() && (
            <div className="mt-6 space-y-4">
              <div className="flex w-fit gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md">
                {TABS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setTab(item.value);
                      setGenre('Tous');
                    }}
                    className={cn(
                      'rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-300 sm:px-5',
                      tab === item.value && genre === 'Tous'
                        ? 'bg-white text-flix-black'
                        : 'text-white/50 hover:text-white'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
                {GENRES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setGenre(item)}
                    className={cn(
                      'shrink-0 rounded-full border px-4 py-1.5 text-[13px] font-medium transition-all duration-300',
                      genre === item
                        ? 'border-flix-red/50 bg-flix-red/15 text-white'
                        : 'border-white/10 bg-white/[0.03] text-white/50 hover:border-white/25 hover:text-white'
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </PageHero>

        <section className="shell pb-16">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="section-title">
              {query.trim()
                ? `Résultats pour « ${query.trim()} »`
                : genre !== 'Tous'
                  ? genre
                  : TABS.find((item) => item.value === tab)?.label}
            </h2>
            {!busy && displayedItems.length > 0 && (
              <span className="text-[13px] text-white/35">{displayedItems.length} titres</span>
            )}
          </div>

          {isLoading || busy ? (
            <GridSkeleton count={14} />
          ) : (
            <ContentGrid
              items={toRowItems(displayedItems)}
              isAuthenticated={isAuthenticated}
              userList={userList}
              emptyTitle={query.trim() ? 'Aucune série trouvée' : 'Rien à afficher'}
              emptyDescription={
                query.trim()
                  ? `Aucune série ne correspond à « ${query.trim() } ». Essayez un autre titre.`
                  : 'Ce genre ne contient aucune série pour le moment.'
              }
            />
          )}
        </section>

        {!isLoading && !isFiltering && (
          <div className="pb-10">
            <ContentRow
              eyebrow="Cette semaine"
              title="Séries en tendance"
              items={toRowItems(trending)}
              isAuthenticated={isAuthenticated}
              userList={userList}
            />
            <ContentRow
              eyebrow="La crème"
              title="Les mieux notées"
              items={toRowItems(topRated)}
              isAuthenticated={isAuthenticated}
              userList={userList}
            />
          </div>
        )}
      </main>

    </div>
  );
};

export default Series;
