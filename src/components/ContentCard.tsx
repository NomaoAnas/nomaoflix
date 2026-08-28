import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Info, Star, Crown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export interface ContentCardProps {
  id: string;
  title: string;
  image: string;
  type: 'movie' | 'series';
  isPremium: boolean;
  inMyList?: boolean;
  isAuthenticated?: boolean;
  /** Note TMDB sur 10 */
  rating?: number;
  /** Date de sortie ISO — seule l'année est affichée */
  releaseDate?: string;
  genres?: string[];
  /** Numéro affiché en grand pour les classements type « Top 10 » */
  rank?: number;
  /** Ouvre la bande-annonce au lieu de naviguer */
  onPlayTrailer?: (id: string) => void;
  hasTrailer?: boolean;
  className?: string;
}

export const getContentUrl = (id: string, type: 'movie' | 'series') =>
  `/${type === 'movie' ? 'film' : 'serie'}/${id}`;

const ContentCard = ({
  id,
  title,
  image,
  type,
  isPremium,
  inMyList = false,
  isAuthenticated = false,
  rating,
  releaseDate,
  genres = [],
  rank,
  onPlayTrailer,
  hasTrailer = false,
  className,
}: ContentCardProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [added, setAdded] = useState(inMyList);
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const year = releaseDate ? new Date(releaseDate).getFullYear() : null;
  const href = getContentUrl(id, type);

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAddToList = (e: React.MouseEvent) => {
    stop(e);

    if (!isAuthenticated) {
      toast({
        title: 'Connexion requise',
        description: 'Connectez-vous pour ajouter des titres à votre liste.',
        variant: 'destructive',
      });
      return;
    }

    const stored: string[] = JSON.parse(localStorage.getItem('userList') || '[]');
    const next = added ? stored.filter((item) => item !== id) : [...new Set([...stored, id])];
    localStorage.setItem('userList', JSON.stringify(next));
    setAdded(!added);

    toast({
      title: added ? 'Retiré de votre liste' : 'Ajouté à votre liste',
      description: `« ${title} »`,
    });
  };

  const handlePlay = (e: React.MouseEvent) => {
    stop(e);
    if (hasTrailer && onPlayTrailer) {
      onPlayTrailer(id);
      return;
    }
    navigate(href);
  };

  return (
    <div className={cn('group/card relative', className)}>
      {/* Halo rouge diffus au survol */}
      <div className="pointer-events-none absolute -inset-3 -z-10 rounded-[1.75rem] bg-flix-red/25 opacity-0 blur-2xl transition-opacity duration-500 group-hover/card:opacity-100" />

      {/* Numéro de classement, débordant à gauche de l'affiche */}
      {rank && (
        <span
          aria-hidden="true"
          className="rank-number pointer-events-none absolute bottom-12 left-0 z-0 -translate-x-[58%] select-none text-[7rem] transition-transform duration-500 ease-out-expo group-hover/card:-translate-y-1.5 sm:text-[8.5rem]"
        >
          {rank}
        </span>
      )}

      <Link
        to={href}
        aria-label={title}
        className="relative z-10 block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-flix-red focus-visible:ring-offset-2 focus-visible:ring-offset-flix-black"
      >
        <div
          className={cn(
            'relative aspect-[2/3] overflow-hidden rounded-2xl bg-flix-surface ring-1 ring-white/[0.07]',
            'shadow-card transition-all duration-500 ease-out-expo',
            'group-hover/card:-translate-y-1.5 group-hover/card:shadow-card-hover group-hover/card:ring-white/25'
          )}
        >
          {/* Visuel */}
          {!imgFailed && image ? (
            <img
              src={image}
              alt={title}
              loading="lazy"
              decoding="async"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              className={cn(
                'drag-none absolute inset-0 h-full w-full object-cover object-center',
                'transition-[transform,opacity] ease-out-expo [transition-duration:900ms]',
                'group-hover/card:scale-[1.09]',
                imgLoaded ? 'opacity-100' : 'opacity-0'
              )}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-flix-elevated to-flix-void">
              <span className="font-display text-4xl font-black text-white/15">
                {title.charAt(0).toUpperCase()}
              </span>
            </div>
          )}

          {/* Placeholder pendant le chargement */}
          {!imgLoaded && !imgFailed && <div className="skeleton absolute inset-0 rounded-2xl" />}

          {/* Voile de lecture */}
          <div className="poster-scrim absolute inset-0 opacity-70 transition-opacity duration-500 group-hover/card:opacity-100" />

          {/* Badges haut */}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
            {isPremium ? (
              <span className="badge-premium">
                <Crown className="h-2.5 w-2.5" />
                Premium
              </span>
            ) : (
              <span />
            )}

            {typeof rating === 'number' && rating > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-[3px] text-[11px] font-semibold text-white backdrop-blur-md">
                <Star className="h-2.5 w-2.5 fill-flix-gold text-flix-gold" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>

          {/* Panneau d'actions révélé au survol */}
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 p-3',
              'translate-y-3 opacity-0 transition-all duration-500 ease-out-expo',
              'group-hover/card:translate-y-0 group-hover/card:opacity-100',
              'focus-within:translate-y-0 focus-within:opacity-100'
            )}
          >
            <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-white/70">
              <span className="rounded border border-white/20 px-1.5 py-px text-[9px] uppercase tracking-wider">
                {type === 'movie' ? 'Film' : 'Série'}
              </span>
              {year && <span>{year}</span>}
              {genres.slice(0, 1).map((genre) => (
                <span key={genre} className="truncate">
                  {genre}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePlay}
                aria-label={'Lire ' + title}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-flix-black shadow-lg transition-transform duration-200 hover:scale-110 active:scale-95"
              >
                <Play className="h-4 w-4 fill-current" />
              </button>

              <button
                type="button"
                onClick={handleAddToList}
                aria-label={added ? 'Retirer de ma liste' : 'Ajouter à ma liste'}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 hover:scale-110 active:scale-95',
                  added
                    ? 'border-flix-red/60 bg-flix-red/25 text-white'
                    : 'border-white/30 bg-black/50 text-white hover:border-white/60'
                )}
              >
                {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  stop(e);
                  navigate(href);
                }}
                aria-label={'Plus d’informations sur ' + title}
                className="ml-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-md transition-all duration-200 hover:scale-110 hover:border-white/60 active:scale-95"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>
          </div>

        </div>

        {/* Légende sous l'affiche */}
        <div className="mt-2.5 space-y-0.5 px-0.5">
          <h3 className="truncate text-[13px] font-semibold text-white/90 transition-colors duration-300 group-hover/card:text-white sm:text-sm">
            {title}
          </h3>
          <p className="truncate text-[11px] text-white/40">
            {[type === 'movie' ? 'Film' : 'Série', year, genres[0]].filter(Boolean).join(' • ')}
          </p>
        </div>
      </Link>
    </div>
  );
};

export default ContentCard;
