import React from 'react';
import { cn } from '@/lib/utils';

interface PageHeroProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Image d'ambiance affichée en fond, très assombrie */
  backdrop?: string;
  /** Contrôles affichés sous le titre (recherche, filtres…) */
  children?: React.ReactNode;
  /** Bloc aligné à droite du titre (statistiques, actions…) */
  aside?: React.ReactNode;
  className?: string;
}

const PageHero = ({
  eyebrow,
  title,
  description,
  backdrop,
  children,
  aside,
  className,
}: PageHeroProps) => (
  <section className={cn('relative overflow-hidden pb-8 pt-28 lg:pt-32', className)}>
    {backdrop && (
      <>
        <img
          src={backdrop}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[center_25%] opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-flix-black/85 via-flix-black/92 to-flix-black" />
      </>
    )}

    {/* Halo décoratif */}
    <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-flix-red/15 blur-[100px]" />

    <div className="shell relative">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl animate-fade-up">
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="font-display text-4xl font-black leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/50">{description}</p>
          )}
        </div>

        {aside && <div className="shrink-0">{aside}</div>}
      </div>

      {children && <div className="mt-8">{children}</div>}
    </div>
  </section>
);

export default PageHero;
