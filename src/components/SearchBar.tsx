import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { tmdbService, ContentItem } from '../services/tmdbService';
import { Button } from '@/components/ui/button';

interface SearchBarProps {
  onClose?: () => void;
  isMobile?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onClose, isMobile = false }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Focus automatique sur l'input
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Gérer les clics à l'extérieur pour fermer les résultats
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Recherche en temps réel avec debounce
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (searchQuery.trim().length > 2) {
      timeoutRef.current = setTimeout(async () => {
        setIsLoading(true);
        try {
          const results = await tmdbService.searchContent(searchQuery.trim(), 1);
          setSearchResults(results.slice(0, 6)); // Limite à 6 résultats
          setShowResults(true);
        } catch (error) {
          console.error('Erreur lors de la recherche:', error);
          setSearchResults([]);
        } finally {
          setIsLoading(false);
        }
      }, 300); // Debounce de 300ms
    } else {
      setSearchResults([]);
      setShowResults(false);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [searchQuery]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowResults(false);
      if (onClose) onClose();
    }
  };

  const handleResultClick = (item: ContentItem) => {
    navigate(`/content/${item.id}`);
    setShowResults(false);
    if (onClose) onClose();
  };

  const handleViewAllResults = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowResults(false);
      if (onClose) onClose();
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div ref={searchRef} className={`relative ${isMobile ? 'w-full' : 'w-64 sm:w-80 lg:w-96'}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-netflux-gray" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={handleInputChange}
            className="w-full pl-9 sm:pl-10 pr-8 sm:pr-9 py-1.5 sm:py-2 bg-netflux-dark/80 border border-netflux-gray/30 rounded-full text-white placeholder-netflux-gray text-sm focus:outline-none focus:ring-0 focus:border-netflux-red transition-all"
            style={{ outline: 'none', boxShadow: 'none' }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-netflux-gray hover:text-white transition-colors rounded-full focus:outline-none focus:ring-0"
              style={{ outline: 'none' }}
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          )}
        </div>
      </form>

      {/* Résultats de recherche en temps réel */}
      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-netflux-dark border border-netflux-gray/30 rounded-lg shadow-xl z-50 max-h-96 overflow-hidden">
          {isLoading ? (
            <div className="p-3 text-center text-netflux-gray text-sm">
              <div className="inline-block animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-netflux-red mr-2"></div>
              Recherche...
            </div>
          ) : searchResults.length > 0 ? (
            <>
              <div className="max-h-64 sm:max-h-80 overflow-y-auto">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleResultClick(item)}
                    className="w-full p-2 sm:p-2.5 flex items-center space-x-2 sm:space-x-3 hover:bg-netflux-gray/10 transition-colors text-left focus:outline-none focus:ring-0"
                    style={{ outline: 'none' }}
                  >
                    <div className="w-8 h-12 sm:w-10 sm:h-14 bg-netflux-gray/20 rounded overflow-hidden flex-shrink-0">
                      {item.posterImage ? (
                        <img
                          src={item.posterImage}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-netflux-gray text-xs">
                          {item.type === 'movie' ? 'Film' : 'Série'}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-medium truncate text-sm">{item.title}</h4>
                      <p className="text-netflux-gray text-xs capitalize">
                        {item.type === 'movie' ? 'Film' : 'Série'}
                        {item.releaseDate && ` • ${new Date(item.releaseDate).getFullYear()}`}
                      </p>
                    </div>
                    {item.isPremium && (
                      <span className="bg-netflux-red text-white text-xs px-1.5 py-0.5 rounded">
                        PREMIUM
                      </span>
                    )}
                  </button>
                ))}
              </div>
              
              {searchQuery.trim() && (
                <div className="border-t border-netflux-gray/20 p-2 sm:p-2.5">
                  <Button
                    onClick={handleViewAllResults}
                    variant="ghost"
                    className="w-full text-netflux-red hover:text-white hover:bg-netflux-red/20 text-sm py-1.5 sm:py-2 focus:outline-none focus:ring-0 rounded-full"
                    style={{ outline: 'none' }}
                  >
                    <span className="hidden sm:inline text-xs">Voir tous les résultats pour "{searchQuery}"</span>
                    <span className="sm:hidden text-xs">Voir tous les résultats</span>
                  </Button>
                </div>
              )}
            </>
          ) : searchQuery.trim().length > 2 ? (
            <div className="p-3 text-center text-netflux-gray text-sm">
              Aucun résultat pour "{searchQuery}"
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default SearchBar;