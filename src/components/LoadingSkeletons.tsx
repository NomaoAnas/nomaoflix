import React from 'react';
import { cn } from '@/lib/utils';

export const HeroSkeleton = () => (
  <section className="relative min-h-[34rem] w-full overflow-hidden sm:min-h-[38rem] lg:h-[80vh] lg:max-h-[50rem]">
    <div className="absolute inset-0 bg-gradient-to-br from-flix-elevated via-flix-surface to-flix-black" />
    <div className="cinematic-scrim absolute inset-0" />
    <div className="relative flex h-full min-h-[inherit] items-end pb-20 pt-28">
      <div className="shell w-full space-y-5">
        <div className="skeleton h-6 w-40 rounded-full" />
        <div className="skeleton h-14 w-[min(28rem,80%)] rounded-2xl" />
        <div className="skeleton h-4 w-64 rounded-full" />
        <div className="space-y-2">
          <div className="skeleton h-3 w-[min(34rem,90%)] rounded-full" />
          <div className="skeleton h-3 w-[min(30rem,80%)] rounded-full" />
        </div>
        <div className="flex gap-3 pt-2">
          <div className="skeleton h-12 w-36 rounded-full" />
          <div className="skeleton h-12 w-44 rounded-full" />
          <div className="skeleton h-12 w-12 rounded-full" />
        </div>
      </div>
    </div>
  </section>
);

export const RowSkeleton = ({ count = 7, className }: { count?: number; className?: string }) => (
  <section className={cn('py-5 sm:py-7', className)}>
    <div className="shell mb-4 flex items-center gap-2.5">
      <span className="h-6 w-[3px] rounded-full bg-white/10" />
      <div className="skeleton h-6 w-48 rounded-lg" />
    </div>
    <div className="scrollbar-hide flex gap-3 overflow-hidden px-4 py-1 sm:gap-4 sm:px-6 lg:px-10 xl:px-14">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="w-[8.5rem] shrink-0 space-y-2.5 xs:w-36 sm:w-40 md:w-44 lg:w-[11.5rem] xl:w-48"
        >
          <div className="skeleton aspect-[2/3] w-full rounded-2xl" />
          <div className="skeleton h-3 w-4/5 rounded-full" />
          <div className="skeleton h-2.5 w-1/2 rounded-full" />
        </div>
      ))}
    </div>
  </section>
);

export const GridSkeleton = ({ count = 12 }: { count?: number }) => (
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="space-y-2.5">
        <div className="skeleton aspect-[2/3] w-full rounded-2xl" />
        <div className="skeleton h-3 w-4/5 rounded-full" />
      </div>
    ))}
  </div>
);

export default RowSkeleton;
