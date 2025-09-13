
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Play, Plus, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import TrailerModal from './TrailerModal';

interface HeroBannerProps {
  id: string;
  title: string;
  overview: string;
  backdropImage: string;
  type: 'movie' | 'series';
  isPremium: boolean;
  isAuthenticated?: boolean;
  userIsPremium?: boolean;
  trailerUrl?: string;
}

const HeroBanner = ({
  id,
  title,
  overview, 
  backdropImage,
  type,
  isPremium,
  isAuthenticated = false,
  userIsPremium = false,
  trailerUrl
}: HeroBannerProps) => {
  const { toast } = useToast();
  const [trailerOpen, setTrailerOpen] = useState(false);

  const handleAddToList = () => {
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour ajouter des contenus à votre liste",
        variant: "destructive",
      });
      return;
    }
    
    // Mock adding to list - in a real app this would call an API
    toast({
      title: "Ajouté à votre liste",
      description: `"${title}" a été ajouté à votre liste`,
    });
  };
  
  const handleTrailer = () => {
    if (trailerUrl) {
      setTrailerOpen(true);
    } else {
      toast({
        title: "Bande annonce indisponible",
        description: "Désolé, la bande annonce n'est pas disponible pour le moment",
      });
    }
  };

  return (
    <div className="relative w-full h-[60vh] sm:h-[70vh] md:h-[80vh] lg:h-[85vh] xl:h-[90vh]">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center" 
        style={{ backgroundImage: `url(${backdropImage})` }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-netflux-black via-netflux-black/80 to-transparent" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col justify-end pb-12 sm:pb-16 md:pb-20 px-4 sm:px-6 md:px-16 max-w-full sm:max-w-2xl md:max-w-4xl">
        <div className="animate-fade-in">
          {/* Premium Badge if needed */}
          {isPremium && (
            <div className="inline-block bg-netflux-red text-white text-xs sm:text-sm font-semibold py-1 px-2 sm:px-3 rounded-md mb-3 sm:mb-4">
              PREMIUM
            </div>
          )}
          
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-3 sm:mb-4 md:mb-6 title-text-shadow leading-tight">
            {title}
          </h1>
          
          <p className="text-sm sm:text-base md:text-lg text-white/80 mb-6 sm:mb-8 line-clamp-2 sm:line-clamp-3 md:line-clamp-4 max-w-full sm:max-w-2xl md:max-w-3xl">
            {overview}
          </p>
          
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
            <Link 
              to={
                isPremium && !userIsPremium 
                  ? "/premium" 
                  : `/${type}/${id}/watch`
              }
            >
              <Button 
                size="lg" 
                className="bg-white text-netflux-black hover:bg-white/90 w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 md:px-8 py-2 sm:py-3"
              >
                <Play className="mr-1 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5" /> Lecture
              </Button>
            </Link>
            
            {trailerUrl && (
              <Button 
                variant="outline" 
                size="lg" 
                className="border-gray-400 text-white hover:bg-white/20 w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 md:px-8 py-2 sm:py-3"
                onClick={handleTrailer}
              >
                <Info className="mr-1 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5" /> 
                <span className="hidden sm:inline">Bande annonce</span>
                <span className="sm:hidden">Bande-annonce</span>
              </Button>
            )}
            
            <Button 
              variant="outline" 
              size="lg" 
              className="border-gray-400 text-white hover:bg-white/20 w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 md:px-8 py-2 sm:py-3"
              onClick={handleAddToList}
            >
              <Plus className="mr-1 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5" /> 
              <span className="hidden sm:inline">Ma Liste</span>
              <span className="sm:hidden">Liste</span>
            </Button>
          </div>
        </div>
      </div>
      
      {trailerUrl && (
        <TrailerModal
          isOpen={trailerOpen}
          onClose={() => setTrailerOpen(false)}
          trailerUrl={trailerUrl}
          title={title}
        />
      )}
    </div>
  );
};

export default HeroBanner;
