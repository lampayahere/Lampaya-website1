import React from 'react';

interface PhysicalPresenceMapProps {
  onSelectCityForBooking?: (cityName: string) => void;
}

export const PhysicalPresenceMap: React.FC<PhysicalPresenceMapProps> = () => {
  return (
    <section
      id="presence"
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-orange-50/40 to-amber-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-slate-200/80 dark:border-slate-800 shadow-lg px-6 py-16 sm:py-20 text-center">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(249,115,22,0.10),transparent)] pointer-events-none"
          aria-hidden="true"
        />
        <h2 className="relative z-10 text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display leading-tight">
          ONE NATION. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
            ENDLESS POSSIBILITIES.
          </span>
        </h2>
      </div>
    </section>
  );
};
