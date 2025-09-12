
import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContentRow from '@/components/ContentRow';
import { 
  getPopularMovies, 
  getNowPlayingMovies, 
  getTopRatedMovies,
  getContentByGenre,
  searchContent,
  ContentItem 
} from '@/services/tmdbService';
import { mockUser } from '@/services/mockData';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter } from 'lucide-react';

const Movies = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);
  const [userRatings, setUserRatings] = useState<{[key: string]: number}>({});
  
  // États pour les données TMDB
  const [popularMovies, setPopularMovies] = useState<ContentItem[]>([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState<ContentItem[]>([]);
  const [topRatedMovies, setTopRatedMovies] = useState<ContentItem[]>([]);
  const [actionMovies, setActionMovies] = useState<ContentItem[]>([]);
  const [thrillerMovies, setThrillerMovies] = useState<ContentItem[]>([]);
  const [sciFiMovies, setSciFiMovies] = useState<ContentItem[]>([]);
  const [searchResults, setSearchResults] = useState<ContentItem[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  
  // Simulating authentication check
  useEffect(() => {
    const checkAuth = () => {
      const authStatus = localStorage.getItem('isAuthenticated') === 'true';
      const premiumStatus = localStorage.getItem('isPremium') === 'true';
      setIsAuthenticated(authStatus);
      setIsPremium(premiumStatus);
      
      if (authStatus) {
        setUserList(mockUser.myList);
        setUserRatings(mockUser.ratings);
      }
    };
    
    checkAuth();
  }, []);

  // Charger les données TMDB
  useEffect(() => {
    const loadMovies = async () => {
      setIsLoading(true);
      try {
        const [
          popular,
          nowPlaying, 
          topRated,
          action,
          thriller,
          sciFi
        ] = await Promise.all([
          getPopularMovies(1),
          getNowPlayingMovies(1),
          getTopRatedMovies(1),
          getContentByGenre('Action'),
          getContentByGenre('Thriller'),
          getContentByGenre('Science-Fiction')
        ]);

        setPopularMovies(popular);
        setNowPlayingMovies(nowPlaying);
        setTopRatedMovies(topRated);
        setActionMovies(action.filter(item => item.type === 'movie').slice(0, 12));
        setThrillerMovies(thriller.filter(item => item.type === 'movie').slice(0, 12));
        setSciFiMovies(sciFi.filter(item => item.type === 'movie').slice(0, 12));
      } catch (error) {
        console.error('Erreur lors du chargement des films:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMovies();
  }, []);

  // Gestion de la recherche
  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim()) {
        setIsSearching(true);
        try {
          const results = await searchContent(searchQuery);
          // Filtrer uniquement les films
          setSearchResults(results.filter(item => item.type === 'movie'));
        } catch (error) {
          console.error('Erreur lors de la recherche:', error);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    };

    const timeoutId = setTimeout(performSearch, 500); // Debounce
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow pt-16 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-netflux-red mx-auto mb-4"></div>
            <p className="text-white text-xl">Chargement des films...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <div className="container mx-auto px-4 pt-8 2xl:max-w-none">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Films</h1>
          <p className="text-netflux-gray mb-4">
            Découvrez notre collection de films pour tous les goûts
          </p>
          
          {/* Barre de recherche */}
          <div className="mb-6">
            <div className="relative">
              <Input
                type="text"
                placeholder="Rechercher un film par titre, genre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-netflux-dark/80 border-netflux-dark text-white py-2 pl-4 pr-12 rounded-lg"
              />
              <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-netflux-gray" size={18} />
              {isSearching && (
                <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-netflux-red"></div>
                </div>
              )}
            </div>
          </div>
          
          {/* Résultats de recherche */}
          {searchQuery && searchResults.length > 0 && (
            <div className="mb-8">
              <ContentRow
                title={`Résultats de recherche pour "${searchQuery}" (${searchResults.length})`}
                items={searchResults.map(movie => ({
                  id: movie.id,
                  title: movie.title,
                  image: movie.posterImage,
                  type: movie.type,
                  isPremium: movie.isPremium,
                  trailerUrl: movie.trailerUrl
                }))}
                isAuthenticated={isAuthenticated}
                userList={userList}
                userRatings={userRatings}
                layout="wide"
              />
            </div>
          )}
          
          {/* Message si aucun résultat */}
          {searchQuery && searchResults.length === 0 && !isSearching && (
            <div className="text-center py-8">
              <p className="text-netflux-gray">Aucun film trouvé pour "{searchQuery}"</p>
            </div>
          )}
          
          {/* Contenu principal affiché seulement s'il n'y a pas de recherche */}
          {!searchQuery && (
            <>
              <Tabs defaultValue="populaire" className="mb-8">
                <TabsList className="bg-netflux-dark/50">
                  <TabsTrigger value="populaire">Populaire</TabsTrigger>
                  <TabsTrigger value="nouveautes">Nouveautés</TabsTrigger>
                  <TabsTrigger value="topnotes">Les mieux notés</TabsTrigger>
                </TabsList>
                <TabsContent value="populaire" className="pt-6">
                  <ContentRow
                    title="Films populaires"
                    items={popularMovies.map(movie => ({
                      id: movie.id,
                      title: movie.title,
                      image: movie.posterImage,
                      type: movie.type,
                      isPremium: movie.isPremium,
                      trailerUrl: movie.trailerUrl
                    }))}
                    isAuthenticated={isAuthenticated}
                    userList={userList}
                    userRatings={userRatings}
                    layout="wide"
                  />
                </TabsContent>
                <TabsContent value="nouveautes" className="pt-6">
                  <ContentRow
                    title="Nouveaux films"
                    items={nowPlayingMovies.map(movie => ({
                      id: movie.id,
                      title: movie.title,
                      image: movie.posterImage,
                      type: movie.type,
                      isPremium: movie.isPremium,
                      trailerUrl: movie.trailerUrl
                    }))}
                    isAuthenticated={isAuthenticated}
                    userList={userList}
                    userRatings={userRatings}
                    layout="wide"
                  />
                </TabsContent>
                <TabsContent value="topnotes" className="pt-6">
                  <ContentRow
                    title="Films les mieux notés"
                    items={topRatedMovies.map(movie => ({
                      id: movie.id,
                      title: movie.title,
                      image: movie.posterImage,
                      type: movie.type,
                      isPremium: movie.isPremium,
                      trailerUrl: movie.trailerUrl
                    }))}
                    isAuthenticated={isAuthenticated}
                    userList={userList}
                    userRatings={userRatings}
                    layout="wide"
                  />
                </TabsContent>
              </Tabs>
              
              {actionMovies.length > 0 && (
                <ContentRow
                  title="Films d'action"
                  items={actionMovies.map(movie => ({
                    id: movie.id,
                    title: movie.title,
                    image: movie.posterImage,
                    type: movie.type,
                    isPremium: movie.isPremium,
                    trailerUrl: movie.trailerUrl
                  }))}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                  userRatings={userRatings}
                  layout="wide"
                />
              )}
              
              {sciFiMovies.length > 0 && (
                <ContentRow
                  title="Science-Fiction"
                  items={sciFiMovies.map(movie => ({
                    id: movie.id,
                    title: movie.title,
                    image: movie.posterImage,
                    type: movie.type,
                    isPremium: movie.isPremium,
                    trailerUrl: movie.trailerUrl
                  }))}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                  userRatings={userRatings}
                  layout="wide"
                />
              )}
              
              {thrillerMovies.length > 0 && (
                <ContentRow
                  title="Thrillers"
                  items={thrillerMovies.map(movie => ({
                    id: movie.id,
                    title: movie.title,
                    image: movie.posterImage,
                    type: movie.type,
                    isPremium: movie.isPremium,
                    trailerUrl: movie.trailerUrl
                  }))}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                  userRatings={userRatings}
                  layout="wide"
                />
              )}
            </>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Movies;
