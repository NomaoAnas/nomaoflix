import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ContentRow from '../components/ContentRow';
import { ContentItem } from '../services/tmdbService';
import { tmdbService } from '../services/tmdbService';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Tv, TrendingUp, Star, Calendar, Filter } from 'lucide-react';

const Series: React.FC = () => {
  const [popularSeries, setPopularSeries] = useState<ContentItem[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<ContentItem[]>([]);
  const [topRatedSeries, setTopRatedSeries] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterGenre, setFilterGenre] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'rating' | 'date'>('popularity');
  const [availableGenres, setAvailableGenres] = useState<string[]>([]);

  useEffect(() => {
    loadSeriesData();
  }, []);

  const loadSeriesData = async () => {
    try {
      setLoading(true);
      const [popular, trending, topRated] = await Promise.all([
        tmdbService.getPopularTVShows(1),
        tmdbService.getTrendingContent('week'),
        tmdbService.getTopRatedTVShows(1)
      ]);

      setPopularSeries(popular.slice(0, 12));
      setTrendingSeries(trending.filter(item => item.type === 'series').slice(0, 12));
      setTopRatedSeries(topRated.slice(0, 12));

      // Extraire les genres disponibles
      const allSeries = [...popular, ...trending, ...topRated];
      const genres = new Set<string>();
      allSeries.forEach(series => {
        series.genres.forEach(genre => genres.add(genre));
      });
      setAvailableGenres(Array.from(genres));

    } catch (error) {
      console.error('Erreur lors du chargement des séries:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortSeries = (series: ContentItem[]) => {
    let filtered = [...series];

    // Filtrer par genre
    if (filterGenre !== 'all') {
      filtered = filtered.filter(series => series.genres.includes(filterGenre));
    }

    // Trier
    switch (sortBy) {
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'date':
        filtered.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
        break;
      case 'popularity':
      default:
        filtered.sort((a, b) => b.popularity - a.popularity);
        break;
    }

    return filtered;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
            <h2 className="text-2xl font-semibold mb-2">Chargement des séries...</h2>
            <p className="text-gray-400">Récupération du contenu depuis TMDB</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* En-tête */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Tv className="h-8 w-8 text-purple-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Séries TV
            </h1>
          </div>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Découvrez les meilleures séries TV, des plus populaires aux dernières sorties
          </p>
        </div>

        {/* Filtres et tri */}
        <div className="mb-8 p-4 bg-white/5 rounded-lg backdrop-blur-sm">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-4 items-center">
              {/* Filtre par genre */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium">Genre:</span>
                <Select value={filterGenre} onValueChange={setFilterGenre}>
                  <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les genres</SelectItem>
                    {availableGenres.map((genre) => (
                      <SelectItem key={genre} value={genre}>
                        {genre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tri */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Trier par:</span>
                <Select value={sortBy} onValueChange={(value: 'popularity' | 'rating' | 'date') => setSortBy(value)}>
                  <SelectTrigger className="w-36 bg-white/10 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popularity">Popularité</SelectItem>
                    <SelectItem value="rating">Note</SelectItem>
                    <SelectItem value="date">Date de sortie</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Indicateurs actifs */}
            {filterGenre !== 'all' && (
              <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">
                {filterGenre}
              </Badge>
            )}
          </div>
        </div>

        {/* Sections de contenu */}
        <div className="space-y-8">
          {/* Tendances de la semaine */}
          <ContentRow
            title="🔥 Tendances de la Semaine"
            items={filterAndSortSeries(trendingSeries).slice(0, 10).map(series => ({
              id: series.id,
              title: series.title,
              image: series.posterImage,
              type: series.type,
              isPremium: series.isPremium,
              trailerUrl: series.trailerUrl
            }))}
            seeAllLink="/search?q=trending+series"
          />

          {/* Séries populaires */}
          <ContentRow
            title="⭐ Séries Populaires"
            items={filterAndSortSeries(popularSeries).slice(0, 10).map(series => ({
              id: series.id,
              title: series.title,
              image: series.posterImage,
              type: series.type,
              isPremium: series.isPremium,
              trailerUrl: series.trailerUrl
            }))}
            seeAllLink="/search?q=popular+series"
          />

          {/* Mieux notées */}
          <ContentRow
            title="🏆 Mieux Notées"
            items={filterAndSortSeries(topRatedSeries).slice(0, 10).map(series => ({
              id: series.id,
              title: series.title,
              image: series.posterImage,
              type: series.type,
              isPremium: series.isPremium,
              trailerUrl: series.trailerUrl
            }))}
            seeAllLink="/search?q=top+rated+series"
          />
        </div>

        {/* Statistiques */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center p-6 bg-white/5 rounded-lg backdrop-blur-sm">
            <div className="text-3xl font-bold text-purple-400 mb-2">
              {popularSeries.length}+
            </div>
            <div className="text-sm text-gray-400">Séries Populaires</div>
          </div>
          <div className="text-center p-6 bg-white/5 rounded-lg backdrop-blur-sm">
            <div className="text-3xl font-bold text-blue-400 mb-2">
              {trendingSeries.length}+
            </div>
            <div className="text-sm text-gray-400">Tendances</div>
          </div>
          <div className="text-center p-6 bg-white/5 rounded-lg backdrop-blur-sm">
            <div className="text-3xl font-bold text-green-400 mb-2">
              {topRatedSeries.length}+
            </div>
            <div className="text-sm text-gray-400">Mieux Notées</div>
          </div>
          <div className="text-center p-6 bg-white/5 rounded-lg backdrop-blur-sm">
            <div className="text-3xl font-bold text-yellow-400 mb-2">
              {availableGenres.length}+
            </div>
            <div className="text-sm text-gray-400">Genres Disponibles</div>
          </div>
        </div>

        {/* Call to action */}
        <div className="mt-12 text-center">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 rounded-2xl">
            <h3 className="text-2xl font-bold mb-4">
              Explorez toutes nos séries
            </h3>
            <p className="text-gray-200 mb-6">
              Utilisez la recherche pour trouver exactement ce que vous cherchez
            </p>
            <Link to="/search?q=series">
              <Button className="bg-white text-purple-600 hover:bg-gray-100">
                Rechercher des Séries
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Series;
