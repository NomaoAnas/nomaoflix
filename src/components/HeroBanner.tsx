import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Info, Star, Crown, Volume2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import TrailerModal from './TrailerModal';
import { getContentUrl } from './ContentCard';
import { cn } from '@/lib/utils';

export interface HeroItem {
  id: string;
  title: string;
  overview: string;
  backdropImage: string;
  posterImage?: string;
  type: 'movie' | 'series';
  isPremium: boolean;
  rating?: number;
  releaseDate?: string;
  genres?: string[];
  trailerUrl?: string;
  seasons?: number;
  duration?: number;
}

interface HeroBannerProps {
  items: HeroItem[];
  isAuthenticated?: boolean;
  userIsPremium?: boolean;
  /** Durée d'affichage d'une diapositive (ms) */
  interval?: number;
}

const SLIDE_DURATION = 9000;

const HeroBanner = ({
  items,
  isAuthenticated = false,
  userIsPremium = false,
  interval = SLIDE_DURATION,
}: HeroBannerProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [myList, setMyList] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const slides = items.filter(Boolean).slice(0, 5);
  const active = slides[index];

  useEffect(() => {
    setMyList(JSON.parse(localStorage.getItem('userList') || '[]'));
  }, []);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % Math.max(slides.length, 1));
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    timerRef.current = setInterval(next, interval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused, next, interval, slides.length]);

  if (!active) return null;

  const inList = myList.includes(active.id);
  const year = active.releaseDate ? new Date(active.releaseDate).getFullYear() : null;
  const matchScore = active.rating ? Math.round(active.rating * 10) : null;
  const detailsUrl = getContentUrl(active.id, active.type);

  const handleAddToList = () => {
    if (!isAuthenticated) {
      toast({
        title: 'Connexion requise',
        description: 'Connectez-vous pour ajouter des titres à votre liste.',
        variant: 'destructive',
      });
      return;
    }

    const stored: string[] = JSON.parse(localStorage.getItem('userList') || '[]');
    const updated = inList
      ? stored.filter((item) => item !== active.id)
      : [...new Set([...stored, active.id])];

    localStorage.setItem('userList', JSON.stringify(updated));
    setMyList(updated);
    toast({
      title: inList ? 'Retiré de votre liste' : 'Ajouté à votre liste',
      description: `« ${active.title} »`,
    });
  };

  const handleWatch = () => {
    if (active.isPremium && !userIsPremium) {
      navigate('/premium');
      return;
    }
    navigate(detailsUrl);
  };

  const runtime =
    active.type === 'movie' && active.duration
      ? `${Math.floor(active.duration / 60)}h ${String(active.duration % 60).padStart(2, '0')}`
      : active.type === 'series' && active.seasons
        ? `${active.seasons} saison${active.seasons > 1 ? 's' : ''}`
        : null;

  return (
    <section
      className="relative min-h-[34rem] w-full overflow-hidden sm:min-h-[38rem] lg:h-[88vh] lg:max-h-[54rem]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Visuels superposés en fondu enchaîné */}
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          aria-hidden={i !== index}
          className={cn(
            'absolute inset-0 transition-opacity duration-1000 ease-out',
            i === index ? 'opacity-100' : 'opacity-0'
          )}
        >
          <img
            src={slide.backdropImage}
            alt=""
            className={cn(
              'h-full w-full object-cover object-[center_22%]',
              i === index && 'animate-ken-burns'
            )}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </div>
      ))}

      {/* Voiles de lecture */}
      <div className="cinematic-scrim absolute inset-0" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-flix-black to-transparent" />

      {/* Contenu */}
      <div className="relative flex h-full min-h-[inherit] items-end pb-16 pt-28 sm:pb-20 lg:pb-24">
        <div className="shell w-full">
          <div className="flex items-end justify-between gap-8">
            <div key={active.id} className="max-w-xl animate-fade-up lg:max-w-2xl">
              {/* Bandeau contextuel */}
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-flix-red/40 bg-flix-red/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flix-red" />
                  À l'affiche
                </span>
                {active.isPremium && (
                  <span className="badge-premium">
                    <Crown className="h-2.5 w-2.5" />
                    Original Premium
                  </span>
                )}
              </div>

              <h1 className="title-text-shadow mb-4 font-display text-[2.5rem] font-black leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
                {active.title}
              </h1>

              {/* Métadonnées */}
              <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-white/70">
                {matchScore && (
                  <span className="font-bold text-flix-mint">{matchScore} % de compatibilité</span>
                )}
                {year && <span>{year}</span>}
                {runtime && (
                  <>
                    <span className="h-1 w-1 rounded-full bg-white/30" />
                    <span>{runtime}</span>
                  </>
                )}
                {typeof active.rating === 'number' && active.rating > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 fill-flix-gold text-flix-gold" />
                    {active.rating.toFixed(1)}
                  </span>
                )}
                <span className="rounded border border-white/25 px-1.5 py-px text-[10px] font-semibold tracking-wide">
                  4K UHD
                </span>
                <span className="rounded border border-white/25 px-1.5 py-px text-[10px] font-semibold tracking-wide">
                  HDR
                </span>
              </div>

              {active.genres && active.genres.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                  {active.genres.slice(0, 3).map((genre) => (
                    <span key={genre} className="badge-soft">
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              <p className="mb-7 max-w-xl text-sm leading-relaxed text-white/70 line-clamp-3 sm:text-[15px]">
                {active.overview}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <button type="button" onClick={handleWatch} className="btn-primary">
                  <Play className="h-4 w-4 fill-current" />
                  Lecture
                </button>

                {active.trailerUrl && (
                  <button
                    type="button"
                    onClick={() => setTrailerOpen(true)}
                    className="btn-ghost-glass"
                  >
                    <Volume2 className="h-4 w-4" />
                    Bande-annonce
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAddToList}
                  aria-label={inList ? 'Retirer de ma liste' : 'Ajouter à ma liste'}
                  className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95',
                    inList
                      ? 'border-flix-red/60 bg-flix-red/25 text-white'
                      : 'border-white/20 bg-white/[0.08] text-white hover:border-white/40'
                  )}
                >
                  {inList ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                </button>

                <Link
                  to={detailsUrl}
                  aria-label="Plus d'informations"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-white/40 active:scale-95"
                >
                  <Info className="h-5 w-5" />
                </Link>
              </div>
            </div>

            {/* Sélecteur de diapositives (desktop) */}
            {slides.length > 1 && (
              <div className="hidden shrink-0 flex-col gap-2.5 xl:flex">
                <p className="eyebrow mb-1 text-right">À découvrir</p>
                {slides.map((slide, i) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={slide.title}
                    aria-current={i === index}
                    className={cn(
                      'group relative flex w-56 items-center gap-3 overflow-hidden rounded-xl border p-2 text-left transition-all duration-300',
                      i === index
                        ? 'border-white/25 bg-white/[0.09] backdrop-blur-xl'
                        : 'border-white/[0.06] bg-black/25 opacity-60 backdrop-blur-md hover:opacity-100'
                    )}
                  >
                    <span className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-flix-elevated">
                      <img
                        src={slide.posterImage || slide.backdropImage}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-white">
                        {slide.title}
                      </span>
                      <span className="block text-[11px] text-white/45">
                        {slide.type === 'movie' ? 'Film' : 'Série'}
                      </span>
                    </span>

                    {/* Barre de progression de la diapositive active */}
                    {i === index && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
                        <span
                          key={`${slide.id}-${paused}`}
                          className="block h-full bg-flix-red"
                          style={{
                            animation: paused
                              ? 'none'
                              : `shimmer-progress ${interval}ms linear forwards`,
                          }}
                        />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pagination (mobile / tablette) */}
          {slides.length > 1 && (
            <div className="mt-8 flex items-center gap-2 xl:hidden">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Aller à ${slide.title}`}
                  className={cn(
                    'h-1 rounded-full transition-all duration-500 ease-out-expo',
                    i === index ? 'w-8 bg-flix-red' : 'w-4 bg-white/25 hover:bg-white/50'
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {active.trailerUrl && (
        <TrailerModal
          isOpen={trailerOpen}
          onClose={() => setTrailerOpen(false)}
          trailerUrl={active.trailerUrl}
          title={active.title}
        />
      )}

      <style>{`
        @keyframes shimmer-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
};

export default HeroBanner;
