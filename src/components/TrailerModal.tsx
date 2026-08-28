import React from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Clapperboard } from 'lucide-react';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailerUrl: string;
  title: string;
}

/** Transforme une URL YouTube en URL intégrable. */
const getEmbedUrl = (url: string) => {
  if (!url) return '';

  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/
  );

  return match?.[1]
    ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0&modestbranding=1`
    : url;
};

const TrailerModal = ({ isOpen, onClose, trailerUrl, title }: TrailerModalProps) => {
  if (!trailerUrl) return null;

  const embedUrl = getEmbedUrl(trailerUrl);
  const isYouTube = trailerUrl.includes('youtube.com') || trailerUrl.includes('youtu.be');

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] gap-0 overflow-hidden rounded-2xl border-white/10 bg-flix-void p-0 shadow-[0_40px_120px_-30px_rgba(0,0,0,1)] sm:max-w-[min(64rem,92vw)]">
        <DialogTitle className="sr-only">Bande-annonce de {title}</DialogTitle>

        <div className="relative w-full bg-black pt-[56.25%]">
          {isYouTube ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={embedUrl}
              title={`Bande-annonce de ${title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <video
              className="absolute inset-0 h-full w-full object-contain"
              controls
              autoPlay
              src={trailerUrl}
              title={`Bande-annonce de ${title}`}
            >
              Votre navigateur ne prend pas en charge la lecture de vidéos.
            </video>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-white/[0.07] bg-flix-surface px-5 py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-flix-red/15 text-flix-red">
            <Clapperboard className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-white/35">Bande-annonce</p>
            <h2 className="truncate font-display text-base font-bold text-white">{title}</h2>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TrailerModal;
