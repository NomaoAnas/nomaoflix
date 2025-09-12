
import React, { useState } from 'react';
import ContentCard from './ContentCard';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import TrailerModal from './TrailerModal';
import { getContentById } from '@/services/mockData';

interface ContentItem {
  id: string;
  title: string;
  image: string;
  type: 'movie' | 'series';
  isPremium: boolean;
  trailerUrl?: string;
}

interface ContentRowProps {
  title: string;
  items: ContentItem[];
  seeAllLink?: string;
  isAuthenticated?: boolean;
  userList?: string[];
  userRatings?: {[key: string]: number};
  layout?: 'default' | 'wide';
}

const ContentRow = ({ 
  title, 
  items, 
  seeAllLink,
  isAuthenticated = false,
  userList = [],
  layout = 'default'
}: ContentRowProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [selectedTrailer, setSelectedTrailer] = useState<{url: string, title: string} | null>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (containerRef.current) {
      const { current: container } = containerRef;
      const scrollAmount = container.clientWidth * 0.75;
      
      if (direction === 'left') {
        container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    }
  };

  const handleShowTrailer = (id: string) => {
    const content = getContentById(id);
    if (content && content.trailerUrl) {
      setSelectedTrailer({
        url: content.trailerUrl,
        title: content.title
      });
      setTrailerOpen(true);
    }
  };

  // Show only a limited number on mobile, more on larger screens
  const displayItems = items.slice(0, 20);
  const itemWidth = layout === 'wide' ? "w-[220px]" : "w-[180px]";

  return (
    <div className="py-6">
      <div className={`container mx-auto px-4 ${layout === 'wide' ? '2xl:max-w-none' : ''}`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl md:text-2xl font-medium text-white">{title}</h2>
          {seeAllLink && (
            <Button variant="link" className="text-netflux-light hover:text-white">
              Voir tout
            </Button>
          )}
        </div>
        
        <div className="relative group">
          {/* Scroll Buttons */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-black/70"
            onClick={() => scroll('left')}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-black/70"
            onClick={() => scroll('right')}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
          
          {/* Scrolling Container */}
          <div 
            ref={containerRef}
            className="flex overflow-x-auto overflow-y-hidden pb-2 scrollbar-hide gap-3 scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {displayItems.map((item) => (
              <div key={item.id} className={`flex-shrink-0 ${itemWidth}`}>
                <div className="relative">
                  <ContentCard
                    id={item.id}
                    title={item.title}
                    image={item.image}
                    type={item.type}
                    isPremium={item.isPremium}
                    isAuthenticated={isAuthenticated}
                    inMyList={userList.includes(item.id)}
                  />
                  
                  {item.trailerUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleShowTrailer(item.id);
                      }}
                      className="absolute top-1 left-1 bg-black/60 text-white h-6 w-6 p-1 rounded-full hover:bg-black/80"
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {selectedTrailer && (
        <TrailerModal
          isOpen={trailerOpen}
          onClose={() => setTrailerOpen(false)}
          trailerUrl={selectedTrailer.url}
          title={selectedTrailer.title}
        />
      )}
    </div>
  );
};

export default ContentRow;
