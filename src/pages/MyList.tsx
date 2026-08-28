import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import PageHero from '@/components/PageHero';
import ContentGrid from '@/components/ContentGrid';
import { GridSkeleton } from '@/components/LoadingSkeletons';
import { RowItem } from '@/components/ContentRow';
import { Bookmark, Compass } from 'lucide-react';
import { ContentItem, tmdbService } from '@/services/tmdbService';
import { cn } from '@/lib/utils';

const FILTERS = [
  { value: 'tous', label: 'Tout' },
  { value: 'movie', label: 'Films' },
  { value: 'series', label: 'Séries' },
] as const;

type FilterValue = (typeof FILTERS)[number]['value'];

/** Reconstitue un contenu TMDB à partir d'un identifiant stocké (`movie-123` / `series-456`). */
const fetchFromStoredId = async (storedId: string): Promise<ContentItem | null> => {
  const isMovie = storedId.startsWith('movie-');
  const tmdbId = parseInt(storedId.replace(/^(movie|series)-/, ''), 10);
  if (Number.isNaN(tmdbId)) return null;
  return tmdbService.getContentDetails(tmdbId, isMovie ? 'movie' : 'tv');
};

const MyList = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [storedIds, setStoredIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<FilterValue>('tous');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    setIsAuthenticated(authStatus);

    if (!authStatus) {
      navigate('/login');
      return;
    }

    const ids: string[] = JSON.parse(localStorage.getItem('userList') || '[]');
    setStoredIds(ids);

    if (!ids.length) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        const results = await Promise.all(ids.map(fetchFromStoredId));
        if (!cancelled) setItems(results.filter(Boolean) as ContentItem[]);
      } catch (error) {
        console.error('Erreur lors du chargement de la liste:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const filtered: RowItem[] = useMemo(
    () =>
      items
        .filter((item) => filter === 'tous' || item.type === filter)
        .map((item) => ({
          id: item.id,
          title: item.title,
          image: item.posterImage,
          type: item.type,
          isPremium: item.isPremium,
          rating: item.rating,
          releaseDate: item.releaseDate,
          genres: item.genres,
        })),
    [items, filter]
  );

  const counts = useMemo(
    () => ({
      tous: items.length,
      movie: items.filter((item) => item.type === 'movie').length,
      series: items.filter((item) => item.type === 'series').length,
    }),
    [items]
  );

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <PageHero
          eyebrow="Votre espace"
          title="Ma liste"
          description="Tous les titres que vous avez mis de côté, prêts à être lancés."
          backdrop={items[0]?.backdropImage}
          aside={
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-md">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-flix-red/15 text-flix-red">
                <Bookmark className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-2xl font-black leading-none text-white">
                  {storedIds.length}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-white/40">
                  Titre{storedIds.length > 1 ? 's' : ''} enregistré{storedIds.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          }
        >
          {items.length > 0 && (
            <div className="flex w-fit gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-md">
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={cn(
                    'rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-300 sm:px-5',
                    filter === item.value ? 'bg-white text-flix-black' : 'text-white/50 hover:text-white'
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      'ml-2 text-[11px]',
                      filter === item.value ? 'text-flix-black/50' : 'text-white/30'
                    )}
                  >
                    {counts[item.value]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </PageHero>

        <section className="shell pb-20">
          {isLoading ? (
            <GridSkeleton count={12} />
          ) : (
            <ContentGrid
              items={filtered}
              isAuthenticated={isAuthenticated}
              userList={storedIds}
              emptyTitle="Votre liste est vide"
              emptyDescription="Ajoutez des films et des séries depuis le catalogue pour les retrouver ici en un clin d'œil."
              emptyAction={
                <Link to="/films" className="btn-red">
                  <Compass className="h-4 w-4" />
                  Explorer le catalogue
                </Link>
              }
            />
          )}
        </section>
      </main>

    </div>
  );
};

export default MyList;
