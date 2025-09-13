import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search as SearchIcon, Filter, X, ChevronDown } from 'lucide-react';
import ContentRow from '../components/ContentRow';
import ContentCard from '../components/ContentCard';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ContentItem } from '../services/tmdbService';
import { tmdbService } from '../services/tmdbService';
import { Button } from '@/components/ui/button';

const Search: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ContentItem[]>([]);
  const [suggestions, setSuggestions] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);
  const [userRatings, setUserRatings] = useState<{[key: string]: number}>({});
  const [showFilters, setShowFilters] = useState(false);
  
  // États des filtres
  const [filters, setFilters] = useState({
    type: 'all', // 'all', 'movie', 'series'
    genre: 'all',
    year: 'all',
    rating: 'all',
    premium: 'all', // 'all', 'premium', 'free'
    sortBy: 'popularity' // 'popularity', 'rating', 'release_date', 'title'
  });

  const location = useLocation();
  const navigate = useNavigate();

  // Fonction pour charger les suggestions aléatoires
  const loadSuggestions = useCallback(async () => {
    setLoadingSuggestions(true);
    try {
      // Combiner contenu populaire et tendance pour plus de variété
      const [popularMovies, popularShows, trendingContent] = await Promise.all([
        tmdbService.getPopularMovies(Math.floor(Math.random() * 5) + 1),
        tmdbService.getPopularTVShows(Math.floor(Math.random() * 5) + 1),
        tmdbService.getTrendingContent('week', Math.floor(Math.random() * 3) + 1)
      ]);

      // Mélanger et prendre 20 éléments aléatoirement
      const allContent = [...popularMovies, ...popularShows, ...trendingContent];
      const shuffled = allContent.sort(() => 0.5 - Math.random());
      const randomSuggestions = shuffled.slice(0, 20);
      
      setSuggestions(randomSuggestions);
    } catch (error) {
      console.error('Erreur lors du chargement des suggestions:', error);
      setSuggestions([]);
    } finally {
      setLoadingSuggestions(false);
    }
  }, []);

  // Debounce pour la recherche en temps réel
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  // Fonction de recherche avec debounce
  const debouncedSearch = useCallback((query: string) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      if (query.trim()) {
        performSearch(query.trim());
      } else {
        setSearchResults([]);
        loadSuggestions(); // Recharger les suggestions quand la recherche est vide
      }
    }, 300); // Attendre 300ms après que l'utilisateur arrête de taper

    setSearchTimeout(timeout);
  }, [searchTimeout]);

  useEffect(() => {
    // Vérifier l'état d'authentification
    const authStatus = localStorage.getItem('isAuthenticated') === 'true';
    setIsAuthenticated(authStatus);
    
    if (authStatus) {
      const storedList = JSON.parse(localStorage.getItem('userList') || '[]');
      const storedRatings = JSON.parse(localStorage.getItem('userRatings') || '{}');
      setUserList(storedList);
      setUserRatings(storedRatings);
    }

    // Récupérer le paramètre de recherche depuis l'URL
    const urlParams = new URLSearchParams(location.search);
    const query = urlParams.get('q');
    if (query && query !== searchQuery) {
      setSearchQuery(query);
      performSearch(query);
    } else if (!query) {
      // Si pas de query dans l'URL, charger les suggestions
      loadSuggestions();
    }
  }, [location.search, loadSuggestions]);

  // Effet pour la recherche en temps réel
  useEffect(() => {
    debouncedSearch(searchQuery);
    
    // Cleanup
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchQuery, debouncedSearch]);

  // Nettoyer le timeout au démontage du composant
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  // Appliquer les filtres aux résultats
  const applyFilters = (results: ContentItem[]) => {
    let filteredResults = [...results];

    // Filtrer par type
    if (filters.type !== 'all') {
      filteredResults = filteredResults.filter(item => 
        filters.type === 'movie' ? item.type === 'movie' : item.type === 'series'
      );
    }

    // Filtrer par genre
    if (filters.genre !== 'all') {
      filteredResults = filteredResults.filter(item => 
        item.genres.includes(filters.genre)
      );
    }

    // Filtrer par année
    if (filters.year !== 'all') {
      const targetYear = parseInt(filters.year);
      filteredResults = filteredResults.filter(item => {
        const itemYear = new Date(item.releaseDate).getFullYear();
        return itemYear === targetYear;
      });
    }

    // Filtrer par note
    if (filters.rating !== 'all') {
      const minRating = parseFloat(filters.rating);
      filteredResults = filteredResults.filter(item => item.rating >= minRating);
    }

    // Filtrer par premium
    if (filters.premium !== 'all') {
      const isPremiumFilter = filters.premium === 'premium';
      filteredResults = filteredResults.filter(item => item.isPremium === isPremiumFilter);
    }

    // Trier les résultats
    filteredResults.sort((a, b) => {
      switch (filters.sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'release_date':
          return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'popularity':
        default:
          return 0; // Garder l'ordre par défaut pour la popularité
      }
    });

    return filteredResults;
  };

  // Effectuer la recherche
  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const results = await tmdbService.searchContent(query, 1);
      const filteredResults = applyFilters(results);
      setSearchResults(filteredResults);
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Re-appliquer les filtres quand ils changent
  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    }
  }, [filters]);

  // Gérer les changements dans la barre de recherche
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // Mettre à jour l'URL sans recharger la page
    if (value.trim()) {
      const newUrl = `/search?q=${encodeURIComponent(value.trim())}`;
      window.history.replaceState(null, '', newUrl);
    } else {
      window.history.replaceState(null, '', '/search');
    }
  };

  // Gérer la soumission du formulaire (pour la touche Entrée)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      performSearch(searchQuery.trim());
    }
  };

  // Gérer les changements de filtres
  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({
      type: 'all',
      genre: 'all', 
      year: 'all',
      rating: 'all',
      premium: 'all',
      sortBy: 'popularity'
    });
  };

  // Listes d'options pour les filtres
  const genreOptions = [
    { value: 'all', label: 'Tous les genres' },
    { value: 'Action', label: 'Action' },
    { value: 'Adventure', label: 'Aventure' },
    { value: 'Comedy', label: 'Comédie' },
    { value: 'Drama', label: 'Drame' },
    { value: 'Horror', label: 'Horreur' },
    { value: 'Romance', label: 'Romance' },
    { value: 'Sci-Fi', label: 'Science-Fiction' },
    { value: 'Thriller', label: 'Thriller' }
  ];

  const yearOptions = [
    { value: 'all', label: 'Toutes les années' },
    { value: '2024', label: '2024' },
    { value: '2023', label: '2023' },
    { value: '2022', label: '2022' },
    { value: '2021', label: '2021' },
    { value: '2020', label: '2020' }
  ];

  const ratingOptions = [
    { value: 'all', label: 'Toutes les notes' },
    { value: '8', label: '8+ ⭐' },
    { value: '7', label: '7+ ⭐' },
    { value: '6', label: '6+ ⭐' },
    { value: '5', label: '5+ ⭐' }
  ];

  return (
    <div className="min-h-screen bg-netflux-black">
      <Navbar />
      
      <main className="pt-16 sm:pt-20 pb-6 sm:pb-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Barre de recherche */}
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6 sm:mb-8">
              Rechercher
            </h1>
            
            <form onSubmit={handleSubmit} className="max-w-full sm:max-w-2xl mx-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher des films, séries, acteurs..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 text-base sm:text-lg bg-netflux-dark text-white placeholder-netflux-gray border border-netflux-gray/30 rounded-full focus:outline-none focus:border-netflux-red focus:ring-2 focus:ring-netflux-red/50"
                />
                <button
                  type="submit"
                  className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 p-2 sm:p-3 bg-netflux-red text-white rounded-full hover:bg-netflux-red/90 transition-colors"
                >
                  <SearchIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>
            </form>
          </div>

          {/* Filtres avancés */}
          {searchQuery && (
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 sm:mb-4 gap-3 sm:gap-0">
                <Button
                  onClick={() => setShowFilters(!showFilters)}
                  variant="outline"
                  className="border-netflux-gray text-white hover:bg-netflux-dark text-sm sm:text-base w-full sm:w-auto"
                >
                  <Filter className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Filtres avancés</span>
                  <span className="sm:hidden">Filtres</span>
                  <ChevronDown className={`h-4 w-4 ml-1 sm:ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </Button>
                
                {(filters.type !== 'all' || filters.genre !== 'all' || filters.year !== 'all' || 
                  filters.rating !== 'all' || filters.premium !== 'all' || filters.sortBy !== 'popularity') && (
                  <Button
                    onClick={resetFilters}
                    variant="ghost"
                    className="text-netflux-red hover:text-white text-sm sm:text-base w-full sm:w-auto"
                  >
                    <X className="h-4 w-4 mr-1 sm:mr-2" />
                    Réinitialiser
                  </Button>
                )}
              </div>

              {showFilters && (
                <div className="bg-netflux-dark/50 rounded-lg p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                  {/* Type de contenu */}
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-netflux-gray mb-1 sm:mb-2">Type</label>
                    <select
                      value={filters.type}
                      onChange={(e) => handleFilterChange('type', e.target.value)}
                      className="w-full bg-netflux-dark border border-netflux-gray/30 text-white rounded-md px-2 sm:px-3 py-2 text-xs sm:text-sm focus:outline-none focus:border-netflux-red"
                    >
                      <option value="all">Tous</option>
                      <option value="movie">Films</option>
                      <option value="series">Séries</option>
                    </select>
                  </div>

                  {/* Genre */}
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-netflux-gray mb-1 sm:mb-2">Genre</label>
                    <select
                      value={filters.genre}
                      onChange={(e) => handleFilterChange('genre', e.target.value)}
                      className="w-full bg-netflux-dark border border-netflux-gray/30 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:border-netflux-red"
                    >
                      {genreOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Année */}
                  <div>
                    <label className="block text-sm font-medium text-netflux-gray mb-2">Année</label>
                    <select
                      value={filters.year}
                      onChange={(e) => handleFilterChange('year', e.target.value)}
                      className="w-full bg-netflux-dark border border-netflux-gray/30 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:border-netflux-red"
                    >
                      {yearOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Note */}
                  <div>
                    <label className="block text-sm font-medium text-netflux-gray mb-2">Note</label>
                    <select
                      value={filters.rating}
                      onChange={(e) => handleFilterChange('rating', e.target.value)}
                      className="w-full bg-netflux-dark border border-netflux-gray/30 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:border-netflux-red"
                    >
                      {ratingOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Premium */}
                  <div>
                    <label className="block text-sm font-medium text-netflux-gray mb-2">Abonnement</label>
                    <select
                      value={filters.premium}
                      onChange={(e) => handleFilterChange('premium', e.target.value)}
                      className="w-full bg-netflux-dark border border-netflux-gray/30 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:border-netflux-red"
                    >
                      <option value="all">Tous</option>
                      <option value="free">Gratuit</option>
                      <option value="premium">Premium</option>
                    </select>
                  </div>

                  {/* Trier par */}
                  <div>
                    <label className="block text-sm font-medium text-netflux-gray mb-2">Trier par</label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                      className="w-full bg-netflux-dark border border-netflux-gray/30 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:border-netflux-red"
                    >
                      <option value="popularity">Popularité</option>
                      <option value="rating">Note</option>
                      <option value="release_date">Date de sortie</option>
                      <option value="title">Titre</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Résultats de recherche et suggestions */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              <p className="mt-4 text-white">Recherche en cours...</p>
            </div>
          ) : searchQuery && searchResults.length > 0 ? (
            <div className="mb-12">
              <ContentRow
                title={`Résultats pour "${searchQuery}" (${searchResults.length})`}
                items={searchResults.map(item => ({
                  id: item.id,
                  title: item.title,
                  image: item.posterImage,
                  type: item.type,
                  isPremium: item.isPremium,
                  trailerUrl: item.trailerUrl
                }))}
                isAuthenticated={isAuthenticated}
                userList={userList}
                userRatings={userRatings}
                layout="wide"
              />
            </div>
          ) : searchQuery ? (
            <div className="text-center py-12">
              <div className="mb-6 text-6xl opacity-50">🔍</div>
              <h2 className="text-2xl font-bold text-white mb-4">
                Aucun résultat trouvé
              </h2>
              <p className="text-netflux-gray max-w-md mx-auto">
                Aucun contenu ne correspond à votre recherche "{searchQuery}". 
                Essayez avec d'autres mots-clés ou explorez nos suggestions ci-dessous.
              </p>
              
              {/* Afficher des suggestions même quand aucun résultat n'est trouvé */}
              {suggestions.length > 0 && (
                <div className="mt-12">
                  <ContentRow
                    title="Suggestions pour vous"
                    items={suggestions.slice(0, 10).map(item => ({
                      id: item.id,
                      title: item.title,
                      image: item.posterImage,
                      type: item.type,
                      isPremium: item.isPremium,
                      trailerUrl: item.trailerUrl
                    }))}
                    isAuthenticated={isAuthenticated}
                    userList={userList}
                    userRatings={userRatings}
                    layout="wide"
                  />
                </div>
              )}
            </div>
          ) : loadingSuggestions ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              <p className="mt-4 text-white">Chargement des suggestions...</p>
            </div>
          ) : suggestions.length > 0 ? (
            <div className="space-y-12">
              <div className="text-center">
                <div className="mb-6 text-6xl opacity-50">🎬</div>
                <h2 className="text-2xl font-bold text-white mb-4">
                  Découvrez notre catalogue
                </h2>
                <p className="text-netflux-gray max-w-md mx-auto mb-8">
                  Utilisez la barre de recherche ci-dessus pour trouver 
                  vos films et séries préférés.
                </p>
              </div>

              {/* Suggestions populaires */}
              <ContentRow
                title="Populaire en ce moment"
                items={suggestions.filter(item => item.type === 'movie').slice(0, 10).map(item => ({
                  id: item.id,
                  title: item.title,
                  image: item.posterImage,
                  type: item.type,
                  isPremium: item.isPremium,
                  trailerUrl: item.trailerUrl
                }))}
                isAuthenticated={isAuthenticated}
                userList={userList}
                userRatings={userRatings}
                layout="wide"
              />

              {/* Suggestions séries */}
              {suggestions.filter(item => item.type === 'series').length > 0 && (
                <ContentRow
                  title="Séries recommandées"
                  items={suggestions.filter(item => item.type === 'series').slice(0, 10).map(item => ({
                    id: item.id,
                    title: item.title,
                    image: item.posterImage,
                    type: item.type,
                    isPremium: item.isPremium,
                    trailerUrl: item.trailerUrl
                  }))}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                  userRatings={userRatings}
                  layout="wide"
                />
              )}


            </div>
          ) : loadingSuggestions ? (
            <div className="text-center py-8 sm:py-12">
              <div className="mb-4 sm:mb-6 text-4xl sm:text-5xl md:text-6xl opacity-50">🎬</div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-2 sm:mb-4">
                Chargement des suggestions...
              </h2>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <div className="mb-4 sm:mb-6 text-4xl sm:text-5xl md:text-6xl opacity-50">🎬</div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-2 sm:mb-4">
                Découvrez notre catalogue
              </h2>
              <p className="text-netflux-gray max-w-md mx-auto text-sm sm:text-base px-4">
                Utilisez la barre de recherche ci-dessus pour trouver 
                vos films et séries préférés.
              </p>
            </div>
          ) : (
            // Affichage des suggestions
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">
                Suggestions pour vous
              </h2>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                {suggestions.map((item) => (
                  <ContentCard 
                    key={item.id} 
                    id={item.id}
                    title={item.title}
                    image={item.posterImage}
                    type={item.type}
                    isPremium={item.isPremium}
                    isAuthenticated={false}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Search;
