import React from 'react';

interface TitleScreenProps {
  onStart: () => void;
}

const PREVIEW_ROOM_IMG = '/src/assets/images/living_room_twilight_1796104619368.jpg';

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  return (
    <div className="relative min-h-[calc(100vh-4.5rem)] flex items-center justify-center px-4 py-10 overflow-hidden">
      {/* Photorealistic Living Room Background */}
      <img
        src={PREVIEW_ROOM_IMG}
        alt="Twilight living room ready for Christmas decorating"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-50"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#14100D] via-[#14100D]/75 to-[#14100D]/70"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-2xl w-full rounded-2xl border border-amber-200/15 bg-[#1B1511]/90 backdrop-blur-md p-7 md:p-10 shadow-2xl">
        <p className="text-center text-xs font-medium text-amber-400">
          Living Room Decorating Simulator
        </p>

        <h1
          className="font-display text-3xl md:text-5xl font-semibold text-center text-[#FBF7F0] tracking-tight mt-2"
          style={{ textWrap: 'balance' }}
        >
          Hearthside Christmas
        </h1>

        <p className="text-center text-stone-300 text-base mt-3 max-w-lg mx-auto leading-relaxed">
          Preview your living room—or upload a photo of your own room—as you assemble the tree, hang ornaments, and arrange a complete nativity creche.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-8 pt-6 border-t border-amber-200/15">
          <div>
            <div className="text-xs font-semibold text-amber-400">01. Tree Assembly</div>
            <p className="text-xs text-stone-300 mt-1 leading-relaxed">
              Carry the stand and three tree sections from the storage room, assemble them, and fluff every pine bough.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-amber-400">02. Lights &amp; Trimmings</div>
            <p className="text-xs text-stone-300 mt-1 leading-relaxed">
              Fetch the ornament box, string warm fairy lights, and hang tinsel, stars, berry picks, and blown-glass baubles.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-amber-400">03. Nativity Creche</div>
            <p className="text-xs text-stone-300 mt-1 leading-relaxed">
              Set the wooden creche on the walnut table, line it with golden hay, and arrange all 25 nativity figures.
            </p>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onStart}
            className="px-8 py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-base transition-colors cursor-pointer whitespace-nowrap"
          >
            Start Decorating
          </button>
        </div>
      </div>
    </div>
  );
};
