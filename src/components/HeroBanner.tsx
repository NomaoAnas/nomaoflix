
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
    <div className="relative w-full h-[85vh] md:h-[90vh]">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center" 
        style={{ backgroundImage: `url(${backdropImage})` }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-netflux-black via-netflux-black/80 to-transparent" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col justify-end pb-20 px-6 md:px-16 max-w-4xl">
        <div className="animate-fade-in">
          {/* Premium Badge if needed */}
          {isPremium && (
            <div className="inline-block bg-netflux-red text-white text-sm font-semibold py-1 px-3 rounded-md mb-4">
              PREMIUM
            </div>
          )}
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 title-text-shadow">{title}</h1>
          
          <p className="text-lg text-white/80 mb-8 line-clamp-3 md:line-clamp-4">
            {overview}
          </p>
          
          <div className="flex flex-wrap gap-3">
            <Link 
              to={
                isPremium && !userIsPremium 
                  ? "/premium" 
                  : `/${type}/${id}/watch`
              }
            >
              <Button 
                size="lg" 
                className="bg-white text-netflux-black hover:bg-white/90"
              >
                <Play className="mr-2 h-5 w-5" /> Lecture
              </Button>
            </Link>
            
            {trailerUrl && (
              <Button 
                variant="outline" 
                size="lg" 
                className="border-gray-400 text-white hover:bg-white/20"
                onClick={handleTrailer}
              >
                <Info className="mr-2 h-5 w-5" /> Bande annonce
              </Button>
            )}
            
            <Button 
              variant="outline" 
              size="lg" 
              className="border-gray-400 text-white hover:bg-white/20"
              onClick={handleAddToList}
            >
              <Plus className="mr-2 h-5 w-5" /> Ma Liste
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
