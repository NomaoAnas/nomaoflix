import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ContentCard from './ContentCard';
import TrailerModal from './TrailerModal';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RowItem {
  id: string;
  title: string;
  image: string;
  type: 'movie' | 'series';
  isPremium: boolean;
  trailerUrl?: string;
  rating?: number;
  releaseDate?: string;
  genres?: string[];
}

interface ContentRowProps {
  title: string;
  items: RowItem[];
  /** Sur-titre discret au-dessus du titre de section */
  eyebrow?: string;
  seeAllLink?: string;
  isAuthenticated?: boolean;
  userList?: string[];
  userRatings?: { [key: string]: number };
  /** `top10` affiche un classement numéroté, `wide` conserve l'ancien comportement */
  layout?: 'default' | 'wide' | 'top10';
  className?: string;
}

const ContentRow = ({
  title,
  items,
  eyebrow,
  seeAllLink,
  isAuthenticated = false,
  userList = [],
  layout = 'default',
  className,
}: ContentRowProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [trailer, setTrailer] = useState<{ url: string; title: string } | null>(null);

  const isTop10 = layout === 'top10';
  const displayItems = isTop10 ? items.slice(0, 10) : items.slice(0, 20);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;

    el.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      el.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
  }, [updateArrows, displayItems.length]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.82;
    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  const handleTrailer = (id: string) => {
    const item = displayItems.find((entry) => entry.id === id);
    if (item?.trailerUrl) {
      setTrailer({ url: item.trailerUrl, title: item.title });
    }
  };

  if (!displayItems.length) return null;

  const cardWidth = isTop10
    ? 'w-[10.5rem] xs:w-44 sm:w-48 lg:w-52'
    : 'w-[8.5rem] xs:w-36 sm:w-40 md:w-44 lg:w-[11.5rem] xl:w-48';

  return (
    <section className={cn('group/row relative py-5 sm:py-7', className)}>
      <div className="shell">
        {/* En-tête de section */}
        <div className="mb-3 flex items-end justify-between gap-4 sm:mb-4">
          <div className="min-w-0">
            {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
            <h2 className="section-title flex items-center gap-2.5">
              <span className="h-5 w-[3px] rounded-full bg-flix-red sm:h-6" />
              <span className="truncate">{title}</span>
            </h2>
          </div>

          {seeAllLink && (
            <Link
              to={seeAllLink}
              className="group/link flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/60 transition-all duration-300 hover:border-white/25 hover:bg-white/10 hover:text-white sm:text-[13px]"
            >
              Voir tout
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-0.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Carrousel */}
      <div className="relative mx-auto w-full max-w-[1800px]">
        {/* Flèche gauche */}
        <button
          type="button"
          onClick={() => scroll('left')}
          aria-label="Défiler vers la gauche"
          className={cn(
            'absolute left-0 top-0 z-20 hidden h-full w-12 items-center justify-center md:flex lg:w-14',
            'bg-gradient-to-r from-flix-black via-flix-black/80 to-transparent',
            'transition-opacity duration-300',
            canScrollLeft
              ? 'cursor-pointer opacity-0 group-hover/row:opacity-100'
              : 'pointer-events-none opacity-0'
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 backdrop-blur-md transition-transform duration-200 hover:scale-110">
            <ChevronLeft className="h-5 w-5 text-white" />
          </span>
        </button>

        {/* Flèche droite */}
        <button
          type="button"
          onClick={() => scroll('right')}
          aria-label="Défiler vers la droite"
          className={cn(
            'absolute right-0 top-0 z-20 hidden h-full w-12 items-center justify-center md:flex lg:w-14',
            'bg-gradient-to-l from-flix-black via-flix-black/80 to-transparent',
            'transition-opacity duration-300',
            canScrollRight
              ? 'cursor-pointer opacity-0 group-hover/row:opacity-100'
              : 'pointer-events-none opacity-0'
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/60 backdrop-blur-md transition-transform duration-200 hover:scale-110">
            <ChevronRight className="h-5 w-5 text-white" />
          </span>
        </button>

        <div
          ref={scrollerRef}
          className={cn(
            'scrollbar-hide flex snap-x gap-3 overflow-x-auto scroll-smooth sm:gap-4',
            // Marge interne : laisse respirer l'élévation et le halo des cartes au survol
            'px-4 py-5 sm:px-6 lg:px-10 xl:px-14'
          )}
        >
          {displayItems.map((item, index) => (
            <div
              key={item.id}
              className={cn('shrink-0 snap-start', isTop10 && 'pl-11 sm:pl-14')}
            >
              <ContentCard
                id={item.id}
                title={item.title}
                image={item.image}
                type={item.type}
                isPremium={item.isPremium}
                isAuthenticated={isAuthenticated}
                inMyList={userList.includes(item.id)}
                rating={item.rating}
                releaseDate={item.releaseDate}
                genres={item.genres}
                rank={isTop10 ? index + 1 : undefined}
                hasTrailer={Boolean(item.trailerUrl)}
                onPlayTrailer={handleTrailer}
                className={cardWidth}
              />
            </div>
          ))}

          {/* Carte finale « Voir tout » */}
          {seeAllLink && displayItems.length >= 6 && (
            <Link
              to={seeAllLink}
              className={cn(
                'group/more flex shrink-0 snap-start flex-col items-center justify-center gap-3 rounded-2xl',
                'border border-dashed border-white/12 bg-white/[0.02] text-white/50',
                'transition-all duration-300 hover:border-flix-red/50 hover:bg-flix-red/[0.06] hover:text-white',
                cardWidth
              )}
              style={{ aspectRatio: '2 / 3' }}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-transform duration-300 group-hover/more:scale-110">
                <ArrowRight className="h-5 w-5" />
              </span>
              <span className="text-xs font-medium">Tout explorer</span>
            </Link>
          )}
        </div>
      </div>

      {trailer && (
        <TrailerModal
          isOpen={Boolean(trailer)}
          onClose={() => setTrailer(null)}
          trailerUrl={trailer.url}
          title={trailer.title}
        />
      )}
    </section>
  );
};

export default ContentRow;
