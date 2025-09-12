
import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailerUrl: string;
  title: string;
}

const TrailerModal = ({ isOpen, onClose, trailerUrl, title }: TrailerModalProps) => {
  // Convertir l'URL YouTube en URL d'embed
  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    
    // Extraire l'ID de la vidéo YouTube
    const youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
    const match = url.match(youtubeRegex);
    
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0&modestbranding=1`;
    }
    
    // Si ce n'est pas une URL YouTube, retourner l'URL originale
    return url;
  };

  const embedUrl = getEmbedUrl(trailerUrl);
  const isYouTube = trailerUrl.includes('youtube.com') || trailerUrl.includes('youtu.be');

  // Si pas d'URL de trailer, ne pas afficher le modal
  if (!trailerUrl) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[80vw] max-h-[90vh] p-0 bg-netflux-black border-netflux-dark">
        <div className="relative pt-[56.25%] w-full">
          {isYouTube ? (
            <iframe
              className="absolute inset-0 w-full h-full"
              src={embedUrl}
              title={`Bande annonce de ${title}`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <video
              className="absolute inset-0 w-full h-full object-cover"
              controls
              autoPlay
              src={trailerUrl}
              title={`Bande annonce de ${title}`}
            >
              Votre navigateur ne prend pas en charge la lecture de vidéos.
            </video>
          )}
        </div>
        <div className="p-4">
          <h2 className="text-xl font-bold text-white">Bande annonce: {title}</h2>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TrailerModal;
