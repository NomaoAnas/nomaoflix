import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ContentRow from '../components/ContentRow';
import { ContentItem } from '../services/tmdbService';
import { tmdbService } from '../services/tmdbService';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';

const Search: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ContentItem[]>([]);
  const [filteredResults, setFilteredResults] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreResults, setHasMoreResults] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'movie' | 'series'>('all');
  const [filterGenre, setFilterGenre] = useState<string>('all');
  const [availableGenres, setAvailableGenres] = useState<string[]>([]);

  const location = useLocation();
  const navigate = useNavigate();

  // Récupérer le paramètre de recherche depuis l'URL
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const query = urlParams.get('q');
    if (query && query !== searchQuery) {
      setSearchQuery(query);
      performSearch(query, 1);
    }
  }, [location.search]);

  // Effectuer la recherche
  const performSearch = async (query: string, page: number = 1) => {
    if (!query.trim()) {
      setSearchResults([]);
      setFilteredResults([]);
      return;
    }

    setLoading(true);
    try {
      const results = await tmdbService.searchContent(query, page);
      
      if (page === 1) {
        setSearchResults(results);
        setCurrentPage(1);
      } else {
        setSearchResults(prev => [...prev, ...results]);
      }
      
      setHasMoreResults(results.length === 20); // TMDB retourne 20 résultats par page
      
      // Extraire les genres disponibles
      const genres = new Set<string>();
      results.forEach(item => {
        item.genres.forEach(genre => genres.add(genre));
      });
      setAvailableGenres(Array.from(genres));
      
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Appliquer les filtres
  useEffect(() => {
    let filtered = [...searchResults];

    // Filtrer par type
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }

    // Filtrer par genre
    if (filterGenre !== 'all') {
      filtered = filtered.filter(item => item.genres.includes(filterGenre));
    }

    setFilteredResults(filtered);
  }, [searchResults, filterType, filterGenre]);

  // Gérer la soumission du formulaire
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      performSearch(searchQuery.trim(), 1);
    }
  };

  // Charger plus de résultats
  const loadMore = () => {
    if (!loading && hasMoreResults) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      performSearch(searchQuery, nextPage);
    }
  };

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilterType('all');
    setFilterGenre('all');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* En-tête de recherche */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Recherche
            </h1>
            <p className="text-gray-300">
              Trouvez vos films et séries préférés
            </p>
          </div>

          {/* Formulaire de recherche */}
          <form onSubmit={handleSubmit} className="mb-8">
            <div className="flex gap-2 max-w-2xl mx-auto">
              <Input
                type="text"
                placeholder="Rechercher des films et séries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-white/10 border-white/20 text-white placeholder-gray-400"
              />
              <Button 
                type="submit" 
                disabled={loading || !searchQuery.trim()}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                {loading ? 'Recherche...' : 'Rechercher'}
              </Button>
            </div>
          </form>

          {/* Filtres */}
          {searchResults.length > 0 && (
            <div className="mb-6 p-4 bg-white/5 rounded-lg backdrop-blur-sm">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-4 items-center">
                  {/* Filtre par type */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Type:</span>
                    <Select value={filterType} onValueChange={(value: 'all' | 'movie' | 'series') => setFilterType(value)}>
                      <SelectTrigger className="w-32 bg-white/10 border-white/20 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tous</SelectItem>
                        <SelectItem value="movie">Films</SelectItem>
                        <SelectItem value="series">Séries</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filtre par genre */}
                  {availableGenres.length > 0 && (
                    <div className="flex items-center gap-2">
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
                  )}
                </div>

                {/* Bouton de réinitialisation */}
                {(filterType !== 'all' || filterGenre !== 'all') && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetFilters}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    Réinitialiser
                  </Button>
                )}
              </div>

              {/* Compteur de résultats */}
              <div className="mt-2 flex items-center justify-between text-sm text-gray-400">
                <span>
                  {filteredResults.length} résultat{filteredResults.length !== 1 ? 's' : ''} 
                  {searchQuery && ` pour "${searchQuery}"`}
                </span>
                {(filterType !== 'all' || filterGenre !== 'all') && (
                  <div className="flex gap-2">
                    {filterType !== 'all' && (
                      <Badge variant="secondary" className="bg-blue-500/20 text-blue-300">
                        {filterType === 'movie' ? 'Films' : 'Séries'}
                      </Badge>
                    )}
                    {filterGenre !== 'all' && (
                      <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">
                        {filterGenre}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Résultats de recherche */}
          {loading && currentPage === 1 ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              <p className="mt-2 text-gray-400">Recherche en cours...</p>
            </div>
          ) : filteredResults.length > 0 ? (
            <div className="space-y-8">
              <ContentRow
                title="Résultats de la recherche"
                items={filteredResults.map(item => ({
                  id: item.id,
                  title: item.title,
                  image: item.posterImage,
                  type: item.type,
                  isPremium: item.isPremium,
                  trailerUrl: item.trailerUrl
                }))}
              />
              
              {/* Bouton Charger plus */}
              {hasMoreResults && filterType === 'all' && filterGenre === 'all' && (
                <div className="text-center">
                  <Button
                    onClick={loadMore}
                    disabled={loading}
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    {loading ? 'Chargement...' : 'Charger plus de résultats'}
                  </Button>
                </div>
              )}
            </div>
          ) : searchQuery ? (
            <div className="text-center py-12">
              <div className="mb-4 text-6xl">🔍</div>
              <h2 className="text-2xl font-bold mb-2">Aucun résultat trouvé</h2>
              <p className="text-gray-400 mb-6">
                Aucun film ou série ne correspond à votre recherche "{searchQuery}"
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <p>Suggestions:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Vérifiez l'orthographe de votre recherche</li>
                  <li>Utilisez des mots-clés plus généraux</li>
                  <li>Essayez avec des termes en anglais</li>
                  <li>Recherchez par nom d'acteur ou de réalisateur</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mb-4 text-6xl">🎬</div>
              <h2 className="text-2xl font-bold mb-2">Commencez votre recherche</h2>
              <p className="text-gray-400">
                Utilisez la barre de recherche ci-dessus pour trouver vos films et séries préférés
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Search;
