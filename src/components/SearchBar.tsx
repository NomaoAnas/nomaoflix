import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2, CornerDownLeft, Star } from 'lucide-react';
import { tmdbService, ContentItem } from '../services/tmdbService';
import { getContentUrl } from './ContentCard';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  onClose?: () => void;
  isMobile?: boolean;
  autoFocus?: boolean;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onClose,
  isMobile = false,
  autoFocus = false,
  className,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // Fermeture au clic extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Recherche instantanée (anti-rebond 300 ms)
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    // Le panneau s'ouvre dès la frappe : l'utilisateur voit la recherche démarrer
    setIsOpen(true);
    setIsLoading(true);
    setActiveIndex(-1);

    timeoutRef.current = setTimeout(async () => {
      try {
        const found = await tmdbService.searchContent(query.trim(), 1);
        setResults(found.slice(0, 6));
      } catch (error) {
        console.error('Erreur lors de la recherche:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [query]);

  const goToResults = () => {
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setIsOpen(false);
    onClose?.();
  };

  const openItem = (item: ContentItem) => {
    navigate(getContentUrl(item.id, item.type));
    setIsOpen(false);
    setQuery('');
    onClose?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      onClose?.();
      return;
    }
    if (!isOpen || !results.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      openItem(results[activeIndex]);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={cn('relative', isMobile ? 'w-full' : 'w-full max-w-md', className)}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          goToResults();
        }}
      >
        <div className="group relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40 transition-colors duration-300 group-focus-within:text-flix-red" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Rechercher un film, une série..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length && setIsOpen(true)}
            onKeyDown={handleKeyDown}
            className={cn(
              'h-11 w-full rounded-full border border-white/10 bg-white/[0.05] pl-11 pr-11',
              'text-sm text-white placeholder:text-white/35',
              'backdrop-blur-xl transition-all duration-300',
              'focus:border-white/25 focus:bg-white/[0.09] focus:outline-none'
            )}
          />

          {isLoading ? (
            <Loader2 className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-flix-red" />
          ) : (
            query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setIsOpen(false);
                  inputRef.current?.focus();
                }}
                aria-label="Effacer la recherche"
                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )
          )}
        </div>
      </form>

      {/* Suggestions */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-flix-surface/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
          {isLoading && results.length === 0 ? (
            <div className="space-y-1 p-1.5">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 p-2">
                  <div className="skeleton h-[3.75rem] w-10 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-2/3 rounded-full" />
                    <div className="skeleton h-2.5 w-1/3 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <>
              <ul className="max-h-[22rem] overflow-y-auto p-1.5">
                {results.map((item, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => openItem(item)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors duration-150',
                        activeIndex === index ? 'bg-white/[0.09]' : 'hover:bg-white/[0.06]'
                      )}
                    >
                      <div className="h-[3.75rem] w-10 shrink-0 overflow-hidden rounded-lg bg-flix-elevated">
                        {item.posterImage ? (
                          <img
                            src={item.posterImage}
                            alt={item.title}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-white/30">
                            {item.type === 'movie' ? 'Film' : 'Série'}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-[11px] text-white/45">
                          <span>{item.type === 'movie' ? 'Film' : 'Série'}</span>
                          {item.releaseDate && <span>{new Date(item.releaseDate).getFullYear()}</span>}
                          {item.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5">
                              <Star className="h-2.5 w-2.5 fill-flix-gold text-flix-gold" />
                              {item.rating.toFixed(1)}
                            </span>
                          )}
                        </p>
                      </div>

                      {item.isPremium && <span className="badge-premium shrink-0">Premium</span>}
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={goToResults}
                className="flex w-full items-center justify-between gap-2 border-t border-white/[0.07] px-4 py-3 text-xs font-medium text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                <span className="truncate">Tous les résultats pour « {query} »</span>
                <CornerDownLeft className="h-3.5 w-3.5 shrink-0" />
              </button>
            </>
          ) : (
            !isLoading &&
            query.trim().length >= 2 && (
              <p className="px-4 py-6 text-center text-sm text-white/45">
                Aucun résultat pour « {query} »
              </p>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
