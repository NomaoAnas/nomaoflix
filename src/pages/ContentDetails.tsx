import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContentRow from '@/components/ContentRow';
import VideoPlayer from '@/components/VideoPlayer';
import { Play, Plus, Star, X, Film } from 'lucide-react';
import { ContentItem, tmdbService, getContentByGenre, getSeasonEpisodes, Episode, Season } from '@/services/tmdbService';
import TrailerModal from '@/components/TrailerModal';

// Vidéo d'exemple avec Big Buck Bunny (Creative Commons)
const mockVideoSource = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

// Épisodes d'exemple pour les séries
const mockEpisodes = [
  {
    id: "ep1",
    title: "Le Commencement",
    duration: 2700, // 45 minutes
    description: "Le premier épisode introduit les personnages principaux et pose les bases de l'intrigue.",
    thumbnail: "/placeholder.svg"
  },
  {
    id: "ep2", 
    title: "Les Révélations",
    duration: 2580, // 43 minutes
    description: "Des secrets sont révélés et l'intrigue se complique davantage.",
    thumbnail: "/placeholder.svg"
  },
  {
    id: "ep3",
    title: "Le Tournant",
    duration: 2640, // 44 minutes  
    description: "Un événement majeur change le cours de l'histoire.",
    thumbnail: "/placeholder.svg"
  },
  {
    id: "ep4",
    title: "Confrontations",
    duration: 2760, // 46 minutes
    description: "Les tensions montent et les conflits éclatent au grand jour.",
    thumbnail: "/placeholder.svg"
  },
  {
    id: "ep5",
    title: "Résolutions",
    duration: 2880, // 48 minutes
    description: "Le final de saison apporte des réponses et pose de nouvelles questions.",
    thumbnail: "/placeholder.svg"
  }
];

const ContentDetails = () => {
  const { type, id } = useParams<{ type: string; id: string }>();
  const [content, setContent] = useState<ContentItem | null>(null);
  const [relatedContent, setRelatedContent] = useState<any[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [inMyList, setInMyList] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userRating, setUserRating] = useState(0);
  const [showTrailer, setShowTrailer] = useState(false);
  const [currentEpisode, setCurrentEpisode] = useState("ep1");
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [seasonEpisodes, setSeasonEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  useEffect(() => {
    const loadContentDetails = async () => {
      if (!id || !type) {
        navigate('/not-found');
        return;
      }

      setIsLoading(true);
      try {
        // Parse the TMDB ID from the route parameter
        let tmdbId: number;
        let contentType: 'movie' | 'tv';
        
        if (type === 'film' || type === 'movie') {
          contentType = 'movie';
          // Extract TMDB ID from movie-{id} format
          tmdbId = parseInt(id.replace('movie-', ''));
        } else if (type === 'serie' || type === 'series' || type === 'tv') {
          contentType = 'tv';
          // Extract TMDB ID from series-{id} format
          tmdbId = parseInt(id.replace('series-', ''));
        } else {
          navigate('/not-found');
          return;
        }

        if (isNaN(tmdbId)) {
          navigate('/not-found');
          return;
        }

        // Fetch content details from TMDB
        const contentData = await tmdbService.getContentDetails(tmdbId, contentType);
        
        if (!contentData) {
          navigate('/not-found');
          return;
        }

        setContent(contentData);

        // Load related content based on genres
        if (contentData.genres.length > 0) {
          const primaryGenre = contentData.genres[0];
          const related = await getContentByGenre(primaryGenre);
          // Filter out current content and limit results
          const filteredRelated = related
            .filter(item => item.id !== contentData.id)
            .slice(0, 12)
            .map(item => ({
              id: item.id,
              title: item.title,
              image: item.posterImage,
              type: item.type,
              isPremium: item.isPremium
            }));
          setRelatedContent(filteredRelated);
        }

        // Check authentication status
        const authStatus = localStorage.getItem('isAuthenticated') === 'true';
        const premiumStatus = localStorage.getItem('isPremium') === 'true';
        setIsAuthenticated(authStatus);
        setIsPremiumUser(premiumStatus);
        
        // Check if in user's list (stored in localStorage)
        if (authStatus) {
          const userList = JSON.parse(localStorage.getItem('userList') || '[]');
          setInMyList(userList.includes(contentData.id));
          
          // Get user rating if available (stored in localStorage)
          const userRatings = JSON.parse(localStorage.getItem('userRatings') || '{}');
          if (userRatings[contentData.id]) {
            setUserRating(userRatings[contentData.id]);
          }
        }
      } catch (error) {
        console.error('Erreur lors du chargement des détails:', error);
        toast({
          title: "Erreur de chargement",
          description: "Impossible de charger les détails du contenu.",
          variant: "destructive",
        });
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    loadContentDetails();
  }, [id, type, navigate, toast]);

  // Charger les épisodes d'une saison pour les séries
  const loadSeasonEpisodes = async (tmdbId: number, seasonNumber: number) => {
    if (!content || content.type !== 'series') return;
    
    setLoadingEpisodes(true);
    try {
      const episodes = await getSeasonEpisodes(tmdbId, seasonNumber);
      setSeasonEpisodes(episodes);
      
      // Définir le premier épisode comme épisode actuel si ce n'est pas déjà fait
      if (episodes.length > 0 && !currentEpisode) {
        setCurrentEpisode(episodes[0].id);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des épisodes:', error);
      toast({
        title: "Erreur de chargement",
        description: "Impossible de charger les épisodes de cette saison.",
        variant: "destructive",
      });
    } finally {
      setLoadingEpisodes(false);
    }
  };

  // Effet pour charger les épisodes quand le contenu ou la saison sélectionnée change
  useEffect(() => {
    if (content && content.type === 'series' && content.tmdbId) {
      loadSeasonEpisodes(content.tmdbId, selectedSeason);
    }
  }, [content, selectedSeason]);

  const handlePlayContent = () => {
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour regarder ce contenu",
        variant: "destructive",
      });
      return;
    }
    
    if (content.isPremium && !isPremiumUser) {
      navigate('/premium');
      return;
    }
    
    setShowPlayer(true);
  };

  const handlePlayTrailer = () => {
    console.log('Trailer URL:', content?.trailerUrl); // Debug log
    
    if (content?.trailerUrl) {
      setShowTrailer(true);
    } else {
      toast({
        title: "Bande annonce indisponible",
        description: "La bande annonce de ce contenu n'est pas disponible pour le moment.",
        variant: "destructive",
      });
    }
  };
  
  const handleAddToList = () => {
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour ajouter des contenus à votre liste",
        variant: "destructive",
      });
      return;
    }
    
    // Toggle in list status using localStorage
    const userList = JSON.parse(localStorage.getItem('userList') || '[]');
    let updatedList;
    
    if (inMyList) {
      updatedList = userList.filter((itemId: string) => itemId !== content!.id);
    } else {
      updatedList = [...userList, content!.id];
    }
    
    localStorage.setItem('userList', JSON.stringify(updatedList));
    setInMyList(!inMyList);
    
    toast({
      title: inMyList ? "Retiré de votre liste" : "Ajouté à votre liste",
      description: inMyList 
        ? `"${content.title}" a été retiré de votre liste` 
        : `"${content.title}" a été ajouté à votre liste`,
    });
  };
  
  const handleRating = (rating: number) => {
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour noter ce contenu",
        variant: "destructive",
      });
      return;
    }
    
    // Update rating in localStorage
    const userRatings = JSON.parse(localStorage.getItem('userRatings') || '{}');
    userRatings[content!.id] = rating;
    localStorage.setItem('userRatings', JSON.stringify(userRatings));
    setUserRating(rating);
    
    toast({
      title: "Note enregistrée",
      description: `Vous avez noté "${content.title}" ${rating}/5`,
    });
  };

  const handleEpisodeChange = (episodeId: string) => {
    setCurrentEpisode(episodeId);
    console.log(`Changement vers l'épisode: ${episodeId}`);
    // En réalité, on changerait ici la source vidéo
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-netflux-black flex items-center justify-center">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full bg-netflux-red h-12 w-12"></div>
          <div className="rounded-full bg-netflux-red h-12 w-12"></div>
          <div className="rounded-full bg-netflux-red h-12 w-12"></div>
        </div>
      </div>
    );
  }
  
  if (!content) return null;
  
  return (
    <div className="flex flex-col min-h-screen bg-netflux-black">
      <Navbar />
      
      <main className="flex-grow pt-16">
        {showPlayer ? (
          <div className="fixed inset-0 bg-black z-50">
            <VideoPlayer 
              src={mockVideoSource}
              title={content.title}
              autoPlay={true}
              subtitles={[
                { label: "Français", src: "/subtitles/fr.vtt", lang: "fr" },
                { label: "English", src: "/subtitles/en.vtt", lang: "en" },
                { label: "Español", src: "/subtitles/es.vtt", lang: "es" },
                { label: "Deutsch", src: "/subtitles/de.vtt", lang: "de" }
              ]}
              audioTracks={[
                { label: "Français", src: "/audio/fr.mp3", lang: "fr" },
                { label: "English (Original)", src: "/audio/en.mp3", lang: "en" },
                { label: "Español", src: "/audio/es.mp3", lang: "es" },
                { label: "Deutsch", src: "/audio/de.mp3", lang: "de" }
              ]}
              isPremium={content.isPremium}
              userIsPremium={isPremiumUser}
              onClose={() => setShowPlayer(false)}
              episodes={content.type === 'series' ? mockEpisodes : []}
              currentEpisode={currentEpisode}
              onEpisodeChange={handleEpisodeChange}
              contentType={content.type}
            />
          </div>
        ) : (
          <>
            {/* Hero Banner with Content Details */}
            <div className="relative w-full h-[70vh]">
              {/* Background Image */}
              <div 
                className="absolute inset-0 bg-cover bg-center" 
                style={{ backgroundImage: `url(${content.backdropImage})` }}
              />
              
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-netflux-black via-netflux-black/80 to-transparent" />
              
              {/* Content */}
              <div className="relative h-full w-full px-4 xl:px-8 flex flex-col justify-end pb-12">
                <div className="max-w-3xl">
                  {/* Premium Badge if applicable */}
                  {content.isPremium && (
                    <div className="inline-block bg-netflux-red text-white text-sm font-semibold py-1 px-3 rounded-md mb-4">
                      PREMIUM
                    </div>
                  )}
                  
                  <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 title-text-shadow">
                    {content.title}
                  </h1>
                  
                  <div className="flex items-center flex-wrap gap-3 mb-4">
                    <div className="bg-netflux-dark text-white px-2 py-1 rounded text-sm">
                      {new Date(content.releaseDate).getFullYear()}
                    </div>
                    
                    <div className="bg-netflux-red/20 text-netflux-red px-2 py-1 rounded text-sm">
                      {content.rating.toFixed(1)}/10
                    </div>
                    
                    {content.type === 'movie' ? (
                      <div className="text-netflux-light text-sm">
                        {Math.floor(content.duration / 60)}h {content.duration % 60}min
                      </div>
                    ) : (
                      <div className="text-netflux-light text-sm">
                        {content.seasons} saison{content.seasons > 1 ? 's' : ''} • {content.episodes} épisode{content.episodes > 1 ? 's' : ''}
                      </div>
                    )}
                    
                    <div className="text-netflux-light text-sm">
                      {content.genres.join(', ')}
                    </div>
                  </div>
                  
                  {/* Rating stars */}
                  {isAuthenticated && (
                    <div className="flex items-center mb-4">
                      <div className="text-netflux-light mr-2">Votre note:</div>
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Button 
                            key={star}
                            size="sm" 
                            variant="ghost" 
                            className="text-white hover:bg-white/20 p-1"
                            onClick={() => handleRating(star)}
                          >
                            <Star 
                              className={`h-5 w-5 ${userRating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-white/70'}`} 
                            />
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <p className="text-lg text-white/80 mb-8">
                    {content.overview}
                  </p>
                  
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      size="lg" 
                      className="bg-netflux-red hover:bg-netflux-red/90 text-white"
                      onClick={handlePlayContent}
                    >
                      <Play className="mr-2 h-5 w-5" /> Lecture
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="border-gray-400 text-white hover:bg-white/20"
                      onClick={handlePlayTrailer}
                    >
                      <Film className="mr-2 h-5 w-5" /> 
                      Bande annonce
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className={`border-gray-400 ${inMyList ? 'bg-white/10' : ''} text-white hover:bg-white/20`}
                      onClick={handleAddToList}
                    >
                      <Plus className={`mr-2 h-5 w-5 ${inMyList ? 'text-netflux-red' : ''}`} /> 
                      {inMyList ? 'Dans ma liste' : 'Ajouter à ma liste'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Content Info Sections */}
            <div className="w-full px-4 xl:px-8 2xl:px-16 py-8">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                  {/* Languages */}
                  <div>
                    <h3 className="text-xl text-white font-medium mb-3">Langues et sous-titres</h3>
                    <div className="bg-netflux-dark/50 rounded-lg p-4">
                      <div className="flex flex-col sm:flex-row gap-6">
                        <div>
                          <h4 className="text-netflux-gray text-sm mb-1">Audio</h4>
                          <ul className="text-netflux-light">
                            {content.languages.audio.map((lang: string) => (
                              <li key={lang}>{lang}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h4 className="text-netflux-gray text-sm mb-1">Sous-titres</h4>
                          <ul className="text-netflux-light">
                            {content.languages.subtitles.map((lang: string) => (
                              <li key={lang}>{lang}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Episodes section for series */}
                  {content.type === 'series' && content.seasonsData && (
                    <div>
                      <h3 className="text-xl text-white font-medium mb-3">Épisodes</h3>
                      <div className="bg-netflux-dark/50 rounded-lg p-4">
                        <div className="mb-4">
                          <select 
                            value={selectedSeason}
                            onChange={(e) => setSelectedSeason(Number(e.target.value))}
                            className="bg-netflux-dark text-white rounded-md border-netflux-gray/30 focus:border-netflux-red focus:ring-netflux-red p-2"
                          >
                            {content.seasonsData.map((season) => (
                              <option key={season.id} value={season.seasonNumber}>
                                {season.name} ({season.episodeCount} épisodes)
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        {loadingEpisodes ? (
                          <div className="text-center py-8">
                            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                            <p className="mt-2 text-gray-400">Chargement des épisodes...</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {seasonEpisodes.map((episode, index) => (
                              <div 
                                key={episode.id}
                                className={`flex items-start gap-3 p-3 rounded-md cursor-pointer transition-colors ${
                                  currentEpisode === episode.id ? 'bg-netflux-red/20' : 'hover:bg-netflux-gray/20'
                                }`}
                                onClick={() => setCurrentEpisode(episode.id)}
                              >
                                <div className="flex-shrink-0">
                                  <img
                                    src={episode.thumbnail}
                                    alt={episode.title}
                                    className="w-16 h-9 object-cover rounded"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/160x90?text=Épisode';
                                    }}
                                  />
                                </div>
                                <div className="flex-1">
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h4 className="text-white font-medium">
                                        {episode.episodeNumber}. {episode.title}
                                      </h4>
                                      {episode.rating > 0 && (
                                        <div className="flex items-center gap-1 mt-1">
                                          <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                          <span className="text-yellow-500 text-xs">{episode.rating}</span>
                                        </div>
                                      )}
                                    </div>
                                    {episode.duration && (
                                      <span className="text-netflux-gray text-sm">{episode.duration}min</span>
                                    )}
                                  </div>
                                  <p className="text-netflux-gray text-sm line-clamp-2 mt-1">
                                    {episode.description}
                                  </p>
                                  {episode.airDate && (
                                    <p className="text-netflux-gray text-xs mt-1">
                                      Diffusé le {new Date(episode.airDate).toLocaleDateString('fr-FR')}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <div>
                  <h3 className="text-xl text-white font-medium mb-3">Informations</h3>
                  <div className="bg-netflux-dark/50 rounded-lg p-4">
                    <dl className="space-y-3 text-sm">
                      <div>
                        <dt className="text-netflux-gray">Titre</dt>
                        <dd className="text-white">{content.title}</dd>
                      </div>
                      
                      <div>
                        <dt className="text-netflux-gray">Genre</dt>
                        <dd className="text-white">{content.genres.join(', ')}</dd>
                      </div>
                      
                      <div>
                        <dt className="text-netflux-gray">Date de sortie</dt>
                        <dd className="text-white">
                          {new Date(content.releaseDate).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </dd>
                      </div>
                      
                      {content.type === 'movie' ? (
                        <div>
                          <dt className="text-netflux-gray">Durée</dt>
                          <dd className="text-white">
                            {Math.floor(content.duration / 60)}h {content.duration % 60}min
                          </dd>
                        </div>
                      ) : (
                        <>
                          <div>
                            <dt className="text-netflux-gray">Saisons</dt>
                            <dd className="text-white">{content.seasons}</dd>
                          </div>
                          <div>
                            <dt className="text-netflux-gray">Épisodes</dt>
                            <dd className="text-white">{content.episodes}</dd>
                          </div>
                        </>
                      )}
                      
                      <div>
                        <dt className="text-netflux-gray">Note</dt>
                        <dd className="text-white flex items-center">
                          <svg className="w-5 h-5 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                          </svg>
                          {content.rating.toFixed(1)}/10
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Similar Content */}
            {relatedContent.length > 0 && (
              <div className="w-full">
                <ContentRow 
                  title="Contenu similaire" 
                  items={relatedContent}
                  isAuthenticated={isAuthenticated}
                  userList={JSON.parse(localStorage.getItem('userList') || '[]')}
                  layout="wide"
                />
              </div>
            )}
          </>
        )}
      </main>
      
      {/* Modal de bande-annonce */}
      {content.trailerUrl && (
        <TrailerModal
          isOpen={showTrailer}
          onClose={() => setShowTrailer(false)}
          trailerUrl={content.trailerUrl}
          title={content.title}
        />
      )}
      
      {!showPlayer && <Footer />}
    </div>
  );
};

export default ContentDetails;
