import React, { useEffect, useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroBanner, { HeroItem } from '@/components/HeroBanner';
import ContentRow, { RowItem } from '@/components/ContentRow';
import { HeroSkeleton, RowSkeleton } from '@/components/LoadingSkeletons';
import {
  getPopularMovies,
  getPopularTVShows,
  getTrendingContent,
  getTopRatedMovies,
  getContentByGenre,
  getFeaturedContent,
  ContentItem,
} from '@/services/tmdbService';

/** Convertit un contenu TMDB en élément de carrousel. */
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

const toHeroItems = (items: ContentItem[]): HeroItem[] =>
  items.map((item) => ({
    id: item.id,
    title: item.title,
    overview: item.overview,
    backdropImage: item.backdropImage,
    posterImage: item.posterImage,
    type: item.type,
    isPremium: item.isPremium,
    rating: item.rating,
    releaseDate: item.releaseDate,
    genres: item.genres,
    trailerUrl: item.trailerUrl,
    seasons: item.seasons,
    duration: item.duration,
  }));

const Index = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);

  const [featured, setFeatured] = useState<ContentItem | null>(null);
  const [trending, setTrending] = useState<ContentItem[]>([]);
  const [popularMovies, setPopularMovies] = useState<ContentItem[]>([]);
  const [popularSeries, setPopularSeries] = useState<ContentItem[]>([]);
  const [topRated, setTopRated] = useState<ContentItem[]>([]);
  const [actionContent, setActionContent] = useState<ContentItem[]>([]);
  const [sciFiContent, setSciFiContent] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsAuthenticated(localStorage.getItem('isAuthenticated') === 'true');
    setIsPremium(localStorage.getItem('isPremium') === 'true');
    setUserList(JSON.parse(localStorage.getItem('userList') || '[]'));
  }, []);

  useEffect(() => {
    const loadContent = async () => {
      setIsLoading(true);
      try {
        const [featuredItem, trendingItems, movies, series, top, action, sciFi] = await Promise.all([
          getFeaturedContent(),
          getTrendingContent('week', 1),
          getPopularMovies(1),
          getPopularTVShows(1),
          getTopRatedMovies(1),
          getContentByGenre('Action'),
          getContentByGenre('Science-Fiction'),
        ]);

        setFeatured(featuredItem);
        setTrending(trendingItems);
        setPopularMovies(movies);
        setPopularSeries(series);
        setTopRated(top);
        setActionContent(action);
        setSciFiContent(sciFi);
      } catch (error) {
        console.error('Erreur lors du chargement du contenu TMDB:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadContent();
  }, []);

  /** Diapositives du hero : le contenu mis en avant puis les tendances de la semaine. */
  const heroItems = useMemo(() => {
    const pool = [featured, ...trending].filter(Boolean) as ContentItem[];
    const unique = pool.filter(
      (item, i, all) => all.findIndex((entry) => entry.id === item.id) === i
    );
    return toHeroItems(unique.slice(0, 5));
  }, [featured, trending]);

  /** Contenus enregistrés par l'utilisateur, retrouvés dans les listes déjà chargées. */
  const myListItems = useMemo(() => {
    if (!isAuthenticated || !userList.length) return [];
    const pool = [...popularMovies, ...popularSeries, ...trending, ...topRated, ...actionContent, ...sciFiContent];
    const found = userList
      .map((id) => pool.find((item) => item.id === id))
      .filter(Boolean) as ContentItem[];
    return toRowItems(found);
  }, [isAuthenticated, userList, popularMovies, popularSeries, trending, topRated, actionContent, sciFiContent]);

  if (isLoading) {
    return (
      <div className="page-bg flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <HeroSkeleton />
          <div className="space-y-2 pb-16 pt-6">
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page-bg flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <HeroBanner
          items={heroItems}
          isAuthenticated={isAuthenticated}
          userIsPremium={isPremium}
        />

        {/* Carrousels */}
        <div className="relative z-10 -mt-4 pb-4 sm:-mt-6">
          {myListItems.length > 0 && (
            <ContentRow
              eyebrow="Reprendre"
              title="Ma liste"
              items={myListItems}
              seeAllLink="/ma-liste"
              isAuthenticated={isAuthenticated}
              userList={userList}
            />
          )}

          <ContentRow
            eyebrow="Cette semaine"
            title="Top 10 en France"
            items={toRowItems(trending)}
            layout="top10"
            isAuthenticated={isAuthenticated}
            userList={userList}
          />

          <ContentRow
            eyebrow="Cinéma"
            title="Films populaires"
            items={toRowItems(popularMovies)}
            seeAllLink="/films"
            isAuthenticated={isAuthenticated}
            userList={userList}
          />

          <ContentRow
            eyebrow="Séries"
            title="Séries à suivre"
            items={toRowItems(popularSeries)}
            seeAllLink="/series"
            isAuthenticated={isAuthenticated}
            userList={userList}
          />
        </div>

        {/* Suite du catalogue */}
        <div className="pb-4">
          <ContentRow
            eyebrow="Adrénaline"
            title="Action"
            items={toRowItems(actionContent)}
            seeAllLink="/films"
            isAuthenticated={isAuthenticated}
            userList={userList}
          />

          <ContentRow
            eyebrow="Ailleurs"
            title="Science-Fiction"
            items={toRowItems(sciFiContent)}
            seeAllLink="/films"
            isAuthenticated={isAuthenticated}
            userList={userList}
          />

          <ContentRow
            eyebrow="La sélection"
            title="Les mieux notés"
            items={toRowItems(topRated)}
            seeAllLink="/films"
            isAuthenticated={isAuthenticated}
            userList={userList}
          />
        </div>

      </main>

    </div>
  );
};

export default Index;
