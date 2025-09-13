
import React, { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroBanner from '@/components/HeroBanner';
import ContentRow from '@/components/ContentRow';
import { 
  getPopularMovies,
  getPopularTVShows,
  getTrendingContent,
  getContentByGenre,
  getFeaturedContent,
  ContentItem
} from '@/services/tmdbService';
import { mockUser } from '@/services/mockData';

const Index = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [userList, setUserList] = useState<string[]>([]);
  const [userRatings, setUserRatings] = useState<{[key: string]: number}>({});
  
  // États pour les données TMDB
  const [featuredContent, setFeaturedContent] = useState<ContentItem | null>(null);
  const [popularMovies, setPopularMovies] = useState<ContentItem[]>([]);
  const [popularSeries, setPopularSeries] = useState<ContentItem[]>([]);
  const [actionContent, setActionContent] = useState<ContentItem[]>([]);
  const [sciFiContent, setSciFiContent] = useState<ContentItem[]>([]);
  const [userListContent, setUserListContent] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Simulating authentication check
  useEffect(() => {
    const checkAuth = () => {
      const authStatus = localStorage.getItem('isAuthenticated') === 'true';
      const premiumStatus = localStorage.getItem('isPremium') === 'true';
      setIsAuthenticated(authStatus);
      setIsPremium(premiumStatus);
      
      // In a real app, fetch the user's list from an API
      if (authStatus) {
        setUserList(mockUser.myList);
        setUserRatings(mockUser.ratings);
      }
    };
    
    checkAuth();
  }, []);

  // Charger les données TMDB
  useEffect(() => {
    const loadContent = async () => {
      setIsLoading(true);
      try {
        // Charger le contenu en parallèle
        const [
          featured,
          movies,
          series,
          action,
          sciFi
        ] = await Promise.all([
          getFeaturedContent(),
          getPopularMovies(1),
          getPopularTVShows(1),
          getContentByGenre('Action'),
          getContentByGenre('Science-Fiction')
        ]);

        setFeaturedContent(featured);
        setPopularMovies(movies.slice(0, 12));
        setPopularSeries(series.slice(0, 12));
        setActionContent(action.slice(0, 12));
        setSciFiContent(sciFi.slice(0, 12));

        // Simuler la liste utilisateur avec du contenu TMDB
        if (isAuthenticated && userList.length > 0) {
          // Prendre quelques éléments du contenu populaire comme liste utilisateur
          const userContent = [...movies.slice(0, 3), ...series.slice(0, 3)];
          setUserListContent(userContent);
        }
      } catch (error) {
        console.error('Erreur lors du chargement du contenu TMDB:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadContent();
  }, [isAuthenticated, userList]);

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow pt-16 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-netflux-red mx-auto mb-4"></div>
            <p className="text-white text-xl">Chargement du contenu...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow pt-12 sm:pt-16">
        {/* Hero Banner */}
        {featuredContent && (
          <HeroBanner 
            id={featuredContent.id} 
            title={featuredContent.title} 
            overview={featuredContent.overview} 
            backdropImage={featuredContent.backdropImage}
            type={featuredContent.type}
            isPremium={featuredContent.isPremium}
            isAuthenticated={isAuthenticated}
            userIsPremium={isPremium}
            trailerUrl={featuredContent.trailerUrl}
          />
        )}
        
        {/* Content sections */}
        <div className="pb-8 sm:pb-12">
          {isAuthenticated && userListContent.length > 0 && (
            <ContentRow 
              title="Ma Liste" 
              items={userListContent.map(item => ({
                id: item.id,
                title: item.title,
                image: item.posterImage,
                type: item.type,
                isPremium: item.isPremium,
                trailerUrl: item.trailerUrl
              }))} 
              seeAllLink="/ma-liste"
              isAuthenticated={isAuthenticated}
              userList={userList}
              userRatings={userRatings}
              layout="wide"
            />
          )}
          
          <ContentRow 
            title="Films Populaires" 
            items={popularMovies.map(movie => ({
              id: movie.id,
              title: movie.title,
              image: movie.posterImage,
              type: movie.type,
              isPremium: movie.isPremium,
              trailerUrl: movie.trailerUrl
            }))} 
            seeAllLink="/films"
            isAuthenticated={isAuthenticated}
            userList={userList}
            userRatings={userRatings}
            layout="wide"
          />
          
          <ContentRow 
            title="Séries à Suivre" 
            items={popularSeries.map(series => ({
              id: series.id,
              title: series.title,
              image: series.posterImage,
              type: series.type,
              isPremium: series.isPremium,
              trailerUrl: series.trailerUrl
            }))} 
            seeAllLink="/series"
            isAuthenticated={isAuthenticated}
            userList={userList}
            userRatings={userRatings}
            layout="wide"
          />
          
          <ContentRow 
            title="Action" 
            items={actionContent.map(item => ({
              id: item.id,
              title: item.title,
              image: item.posterImage,
              type: item.type,
              isPremium: item.isPremium,
              trailerUrl: item.trailerUrl
            }))} 
            seeAllLink="/categorie/action"
            isAuthenticated={isAuthenticated}
            userList={userList}
            userRatings={userRatings}
            layout="wide"
          />
          
          <ContentRow 
            title="Science-Fiction" 
            items={sciFiContent.map(item => ({
              id: item.id,
              title: item.title,
              image: item.posterImage,
              type: item.type,
              isPremium: item.isPremium,
              trailerUrl: item.trailerUrl
            }))} 
            seeAllLink="/categorie/science-fiction"
            isAuthenticated={isAuthenticated}
            userList={userList}
            userRatings={userRatings}
            layout="wide"
          />
          
          <div className="container mx-auto px-4 py-8 2xl:max-w-none">
            <div className="bg-gradient-to-r from-netflux-dark to-black/40 rounded-lg p-6 md:p-10">
              <div className="flex flex-col md:flex-row items-center">
                <div className="flex-1 mb-6 md:mb-0 md:mr-6">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Découvrez NomaoFlix Premium</h2>
                  <p className="text-netflux-gray mb-6">
                    Débloquez l'accès à tout notre contenu exclusif, sans restrictions. 
                    Profitez de films et séries en qualité supérieure, sans publicités.
                  </p>
                  <a 
                    href="/premium" 
                    className="inline-flex items-center bg-netflux-red text-white font-medium py-2 px-6 rounded-md hover:bg-netflux-red/90 transition-colors"
                  >
                    En savoir plus
                  </a>
                </div>
                <div className="w-full md:w-1/2 flex justify-center">
                  <div className="relative w-full max-w-sm">
                    <div className="absolute inset-0 bg-netflux-red/20 rounded-full blur-3xl"></div>
                    <video 
                      className="w-full h-auto rounded-lg border-2 border-netflux-red/50 shadow-lg shadow-netflux-red/20 relative z-10"
                      autoPlay 
                      muted 
                      loop 
                      playsInline
                    >
                      <source src="https://player.vimeo.com/external/494071310.hd.mp4?s=346e8fb26af28322da2e5162a25870afb81374fb&profile_id=174" type="video/mp4" />
                    </video>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
