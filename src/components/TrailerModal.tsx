
import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailerUrl: string;
  title: string;
}

const TrailerModal = ({ isOpen, onClose, trailerUrl, title }: TrailerModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[80vw] max-h-[90vh] p-0 bg-netflux-black border-netflux-dark">
        <div className="relative pt-[56.25%] w-full">
          <video
            className="absolute inset-0 w-full h-full object-cover"
            controls
            autoPlay
            src={trailerUrl}
            title={`Bande annonce de ${title}`}
          >
            Votre navigateur ne prend pas en charge la lecture de vidéos.
          </video>
        </div>
        <div className="p-4">
          <h2 className="text-xl font-bold text-white">Bande annonce: {title}</h2>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TrailerModal;
