import React from 'react';
import { SearchX } from 'lucide-react';
import ContentCard from './ContentCard';
import { RowItem } from './ContentRow';
import { cn } from '@/lib/utils';

interface ContentGridProps {
  items: RowItem[];
  isAuthenticated?: boolean;
  userList?: string[];
  /** Message affiché quand la grille est vide */
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  className?: string;
}

const ContentGrid = ({
  items,
  isAuthenticated = false,
  userList = [],
  emptyTitle = 'Aucun résultat',
  emptyDescription = 'Essayez avec un autre titre ou explorez une autre catégorie.',
  emptyAction,
  className,
}: ContentGridProps) => {
  if (!items.length) {
    return (
      <div className="surface flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/30">
          <SearchX className="h-6 w-6" />
        </span>
        <h3 className="mb-2 font-display text-lg font-bold text-white">{emptyTitle}</h3>
        <p className="max-w-sm text-sm text-white/40">{emptyDescription}</p>
        {emptyAction && <div className="mt-6">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7',
        className
      )}
    >
      {items.map((item) => (
        <ContentCard
          key={item.id}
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
        />
      ))}
    </div>
  );
};

export default ContentGrid;
