import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar'
import ContentRow from '@/components/ContentRow';
import { 
  getPopularTVShows,
  getTopRatedTVShows,
  getTrendingContent,
  getContentByGenre,
  searchContent,
  ContentItem 
} from '@/services/tmdbService';
import { mockUser } from '@/services/mockData';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

const Series = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);
  const [userRatings, setUserRatings] = useState<{[key: string]: number}>({});
  
  // États pour les données TMDB
  const [popularSeries, setPopularSeries] = useState<ContentItem[]>([]);
  const [topRatedSeries, setTopRatedSeries] = useState<ContentItem[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<ContentItem[]>([]);
  const [actionSeries, setActionSeries] = useState<ContentItem[]>([]);
  const [dramaSeries, setDramaSeries] = useState<ContentItem[]>([]);
  const [comedySeries, setComedySeries] = useState<ContentItem[]>([]);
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
    const loadSeries = async () => {
      setIsLoading(true);
      try {
        const [
          popular,
          topRated,
          trending,
          action,
          drama,
          comedy
        ] = await Promise.all([
          getPopularTVShows(1),
          getTopRatedTVShows(1),
          getTrendingContent('week'),
          getContentByGenre('Action'),
          getContentByGenre('Drame'),
          getContentByGenre('Comédie')
        ]);

        setPopularSeries(popular);
        setTopRatedSeries(topRated);
        setTrendingSeries(trending.filter(item => item.type === 'series').slice(0, 12));
        setActionSeries(action.filter(item => item.type === 'series').slice(0, 12));
        setDramaSeries(drama.filter(item => item.type === 'series').slice(0, 12));
        setComedySeries(comedy.filter(item => item.type === 'series').slice(0, 12));
      } catch (error) {
        console.error('Erreur lors du chargement des séries:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSeries();
  }, []);

  // Gestion de la recherche
  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim()) {
        setIsSearching(true);
        try {
          const results = await searchContent(searchQuery);
          // Filtrer uniquement les séries
          setSearchResults(results.filter(item => item.type === 'series'));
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
            <p className="text-white text-xl">Chargement des séries...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-16">
        <div className="container mx-auto px-4 pt-8 2xl:max-w-none">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Séries</h1>
          <p className="text-netflux-gray mb-4">
            Découvrez notre collection de séries pour tous les goûts
          </p>
          
          {/* Barre de recherche */}
          <div className="mb-6">
            <div className="relative">
              <Input
                type="text"
                placeholder="Rechercher une série par titre, genre..."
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
                items={searchResults.map(series => ({
                  id: series.id,
                  title: series.title,
                  image: series.posterImage,
                  type: series.type,
                  isPremium: series.isPremium,
                  trailerUrl: series.trailerUrl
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
              <p className="text-netflux-gray">Aucune série trouvée pour "{searchQuery}"</p>
            </div>
          )}
          
          {/* Contenu principal affiché seulement s'il n'y a pas de recherche */}
          {!searchQuery && (
            <>
              <Tabs defaultValue="populaire" className="mb-8">
                <TabsList className="bg-netflux-dark/50">
                  <TabsTrigger value="populaire">Populaire</TabsTrigger>
                  <TabsTrigger value="tendances">Tendances</TabsTrigger>
                  <TabsTrigger value="topnotes">Les mieux notés</TabsTrigger>
                </TabsList>
                <TabsContent value="populaire" className="pt-6">
                  <ContentRow
                    title="Séries populaires"
                    items={popularSeries.map(series => ({
                      id: series.id,
                      title: series.title,
                      image: series.posterImage,
                      type: series.type,
                      isPremium: series.isPremium,
                      trailerUrl: series.trailerUrl
                    }))}
                    isAuthenticated={isAuthenticated}
                    userList={userList}
                    userRatings={userRatings}
                    layout="wide"
                  />
                </TabsContent>
                <TabsContent value="tendances" className="pt-6">
                  <ContentRow
                    title="Séries tendances"
                    items={trendingSeries.map(series => ({
                      id: series.id,
                      title: series.title,
                      image: series.posterImage,
                      type: series.type,
                      isPremium: series.isPremium,
                      trailerUrl: series.trailerUrl
                    }))}
                    isAuthenticated={isAuthenticated}
                    userList={userList}
                    userRatings={userRatings}
                    layout="wide"
                  />
                </TabsContent>
                <TabsContent value="topnotes" className="pt-6">
                  <ContentRow
                    title="Séries les mieux notées"
                    items={topRatedSeries.map(series => ({
                      id: series.id,
                      title: series.title,
                      image: series.posterImage,
                      type: series.type,
                      isPremium: series.isPremium,
                      trailerUrl: series.trailerUrl
                    }))}
                    isAuthenticated={isAuthenticated}
                    userList={userList}
                    userRatings={userRatings}
                    layout="wide"
                  />
                </TabsContent>
              </Tabs>
              
              {actionSeries.length > 0 && (
                <ContentRow
                  title="Séries d'action"
                  items={actionSeries.map(series => ({
                    id: series.id,
                    title: series.title,
                    image: series.posterImage,
                    type: series.type,
                    isPremium: series.isPremium,
                    trailerUrl: series.trailerUrl
                  }))}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                  userRatings={userRatings}
                  layout="wide"
                />
              )}
              
              {dramaSeries.length > 0 && (
                <ContentRow
                  title="Drames"
                  items={dramaSeries.map(series => ({
                    id: series.id,
                    title: series.title,
                    image: series.posterImage,
                    type: series.type,
                    isPremium: series.isPremium,
                    trailerUrl: series.trailerUrl
                  }))}
                  isAuthenticated={isAuthenticated}
                  userList={userList}
                  userRatings={userRatings}
                  layout="wide"
                />
              )}
              
              {comedySeries.length > 0 && (
                <ContentRow
                  title="Comédies"
                  items={comedySeries.map(series => ({
                    id: series.id,
                    title: series.title,
                    image: series.posterImage,
                    type: series.type,
                    isPremium: series.isPremium,
                    trailerUrl: series.trailerUrl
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
      

    </div>
  );
};

export default Series;