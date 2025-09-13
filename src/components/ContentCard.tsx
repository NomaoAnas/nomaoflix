
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Plus, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ContentCardProps {
  id: string;
  title: string;
  image: string;
  type: 'movie' | 'series';
  isPremium: boolean;
  inMyList?: boolean;
  isAuthenticated?: boolean;
}

const ContentCard = ({ 
  id, 
  title, 
  image, 
  type, 
  isPremium, 
  inMyList = false,
  isAuthenticated = false
}: ContentCardProps) => {
  const { toast } = useToast();

  const handleAddToList = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour ajouter des contenus à votre liste",
        variant: "destructive",
      });
      return;
    }
    
    // Mock adding to list - in a real app, this would call an API
    toast({
      title: inMyList ? "Retiré de votre liste" : "Ajouté à votre liste",
      description: inMyList ? 
        `"${title}" a été retiré de votre liste` : 
        `"${title}" a été ajouté à votre liste`,
    });
  };

  const getContentUrl = () => {
    // Générer l'URL appropriée basée sur le type de contenu
    const routeType = type === 'movie' ? 'film' : 'serie';
    return `/${routeType}/${id}`;
  };

  return (
    <Link to={getContentUrl()}>
      <div className="content-card group w-full">
        <div className="relative overflow-hidden rounded-lg">
          {/* Image thumbnail */}
          <img 
            src={image} 
            alt={title}
            className="w-full aspect-[2/3] sm:aspect-[3/4] object-cover object-center transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
          />
          
          {/* Premium badge */}
          {isPremium && (
            <div className="premium-badge text-xs sm:text-sm">PREMIUM</div>
          )}
          
          {/* Overlay with info */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2 sm:p-3">
            <h3 className="text-white font-medium truncate text-sm sm:text-base">{title}</h3>
            
            <div className="flex justify-between items-center mt-2">
              <Button 
                size="sm" 
                variant="ghost" 
                className="text-white hover:bg-white/20 px-1 sm:px-2 py-0 text-xs sm:text-sm"
              >
                <Play className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Voir</span>
                <span className="sm:hidden">▶</span>
              </Button>
              
              <Button 
                size="icon"
                variant="ghost" 
                className="text-white hover:bg-white/20 h-6 w-6 sm:h-7 sm:w-7"
                onClick={handleAddToList}
              >
                <Plus className={`h-3 w-3 sm:h-4 sm:w-4 ${inMyList ? 'text-netflux-red' : 'text-white'}`} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ContentCard;
