import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import ContentRow from '../components/ContentRow';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ContentItem } from '../services/tmdbService';
import { tmdbService } from '../services/tmdbService';

const Search: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);
  const [userRatings, setUserRatings] = useState<{[key: string]: number}>({});

  const location = useLocation();
  const navigate = useNavigate();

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
    }
  }, [location.search]);

  // Effectuer la recherche
  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const results = await tmdbService.searchContent(query, 1);
      setSearchResults(results);
    } catch (error) {
      console.error('Erreur lors de la recherche:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Gérer la soumission du formulaire
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      performSearch(searchQuery.trim());
    }
  };

  return (
    <div className="min-h-screen bg-netflux-black">
      <Navbar />
      
      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          {/* Barre de recherche */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-8">
              Rechercher
            </h1>
            
            <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher des films, séries, acteurs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-6 py-4 text-lg bg-netflux-dark text-white placeholder-netflux-gray border border-netflux-gray/30 rounded-full focus:outline-none focus:border-netflux-red focus:ring-2 focus:ring-netflux-red/50"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-netflux-red text-white rounded-full hover:bg-netflux-red/90 transition-colors"
                >
                  <SearchIcon className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>

          {/* Résultats de recherche */}
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              <p className="mt-4 text-white">Recherche en cours...</p>
            </div>
          ) : searchResults.length > 0 ? (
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
                Essayez avec d'autres mots-clés.
              </p>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mb-6 text-6xl opacity-50">🎬</div>
              <h2 className="text-2xl font-bold text-white mb-4">
                Découvrez notre catalogue
              </h2>
              <p className="text-netflux-gray max-w-md mx-auto">
                Utilisez la barre de recherche ci-dessus pour trouver 
                vos films et séries préférés.
              </p>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Search;
