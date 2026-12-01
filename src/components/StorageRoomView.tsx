import React from 'react';
import { ArrowLeft, Check, PackageOpen } from 'lucide-react';
import { StageId, StorageItemState } from '../types/game';
import { NativityFigureSvg } from './art/NativitySvg';
import { OrnamentIconSvg } from './art/OrnamentSvg';

interface StorageRoomViewProps {
  stage: StageId;
  storage: StorageItemState;
  onFetchItem: (key: keyof StorageItemState) => void;
  onReturnToLivingRoom: () => void;
}

const STORAGE_BG_IMG = '/src/assets/images/storage_room_attic_1796104620584.jpg';

export const StorageRoomView: React.FC<StorageRoomViewProps> = ({
  stage,
  storage,
  onFetchItem,
  onReturnToLivingRoom,
}) => {
  const treeBatchReady =
    storage.treeStandFetched &&
    storage.treeBottomFetched &&
    storage.treeMiddleFetched &&
    storage.treeTopFetched;

  const treeBoxReady = storage.ornamentBoxFetched;
  const nativityBatchReady = storage.crecheFetched && storage.nativityBoxFetched;

  const canLeaveForStage =
    (stage === 'FETCH_TREE' && treeBatchReady) ||
    (stage === 'FETCH_TREE_BOX' && treeBoxReady) ||
    (stage === 'FETCH_NATIVITY' && nativityBatchReady) ||
    (stage !== 'FETCH_TREE' && stage !== 'FETCH_TREE_BOX' && stage !== 'FETCH_NATIVITY');

  return (
    <div className="relative w-full h-full flex flex-col justify-between rounded-xl border border-amber-900/35 bg-[#15110E] shadow-2xl overflow-hidden">
      {/* Photorealistic Storage Room Backdrop */}
      <img
        src={STORAGE_BG_IMG}
        alt="Home holiday storage room shelves"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#120E0B]/95 via-[#16110D]/75 to-[#120E0B]/85 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col justify-between h-full p-5 md:p-7 overflow-y-auto">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-amber-200/15">
          <div>
            <p className="text-xs font-medium text-amber-300/90">
              Storage Room · Holiday Shelving
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#FBF7F0] mt-0.5">
              {stage === 'FETCH_TREE'
                ? 'Bring Out the Christmas Tree & Stand'
                : stage === 'FETCH_TREE_BOX'
                  ? 'Bring Out the Box of Tree Decorations'
                  : stage === 'FETCH_NATIVITY'
                    ? 'Bring Out the Nativity Creche & Statue Box'
                    : 'Holiday Storage Room'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onReturnToLivingRoom}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              canLeaveForStage
                ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                : 'bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{canLeaveForStage ? 'Return to Living Room' : 'Back to Living Room'}</span>
          </button>
        </div>

        {/* Shelving Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 my-5">
          {/* SHELF 1: TREE & STAND */}
          <section
            className={`rounded-xl border p-4 backdrop-blur-md transition-opacity ${
              stage === 'FETCH_TREE'
                ? 'border-amber-500/60 bg-[#1B140F]/88'
                : 'border-stone-700/60 bg-[#18120E]/75 opacity-80'
            }`}
          >
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="font-display text-base font-semibold text-[#FBF7F0]">
                01. Tree Rack
              </h3>
              <span className="text-xs text-stone-300 tabular-nums">
                {[
                  storage.treeStandFetched,
                  storage.treeBottomFetched,
                  storage.treeMiddleFetched,
                  storage.treeTopFetched,
                ].filter(Boolean).length}
                /4 brought
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  key: 'treeStandFetched' as const,
                  label: 'Tree Stand & Linen Skirt',
                  sub: 'Cast-iron tripod base',
                },
                {
                  key: 'treeBottomFetched' as const,
                  label: 'Bottom Tree Section',
                  sub: 'Lower packed boughs',
                },
                {
                  key: 'treeMiddleFetched' as const,
                  label: 'Middle Tree Section',
                  sub: 'Center packed boughs',
                },
                {
                  key: 'treeTopFetched' as const,
                  label: 'Top Tree Section',
                  sub: 'Upper crown & spire',
                },
              ].map((item) => {
                const fetched = storage[item.key];
                const isRelevant = stage === 'FETCH_TREE';
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={fetched || !isRelevant}
                    onClick={() => onFetchItem(item.key)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-left transition-all ${
                      fetched
                        ? 'border-emerald-700/60 bg-emerald-950/50 text-emerald-200 cursor-default'
                        : isRelevant
                          ? 'border-amber-600/60 bg-[#291F18]/90 hover:bg-[#36281F] hover:border-amber-400 text-[#FBF7F0] cursor-pointer'
                          : 'border-stone-800 bg-stone-900/50 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">{item.label}</div>
                      <div className="text-xs text-stone-400">{item.sub}</div>
                    </div>
                    {fetched ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                        <Check className="w-4 h-4" />
                        In Room
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-amber-400 shrink-0">
                        Bring
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* SHELF 2: ORNAMENT & LIGHTS BOX */}
          <section
            className={`rounded-xl border p-4 backdrop-blur-md transition-opacity ${
              stage === 'FETCH_TREE_BOX'
                ? 'border-amber-500/60 bg-[#1B140F]/88'
                : 'border-stone-700/60 bg-[#18120E]/75 opacity-80'
            }`}
          >
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="font-display text-base font-semibold text-[#FBF7F0]">
                02. Tree Trimming Crate
              </h3>
              <span className="text-xs text-stone-300 tabular-nums">
                {storage.ornamentBoxFetched ? '1/1' : '0/1'} brought
              </span>
            </div>

            <div className="rounded-lg border border-stone-700/60 bg-[#140F0C]/85 p-3 mb-3 flex items-center justify-around">
              <OrnamentIconSvg category="bauble" color="#B91C1C" accentColor="#FCA5A5" variant="striped" size={34} />
              <OrnamentIconSvg category="tinsel" color="#F59E0B" accentColor="#FDE68A" variant="garland" size={34} />
              <OrnamentIconSvg category="star" color="#FBBF24" accentColor="#FEF3C7" variant="topper" size={34} />
              <OrnamentIconSvg category="pick" color="#B91C1C" accentColor="#15803D" variant="holly" size={34} />
            </div>

            <p className="text-xs text-stone-300 leading-relaxed mb-4">
              Contains warm micro-LED string lights, gold, silver &amp; cranberry tinsels, Bethlehem topper &amp; hanging stars, holly &amp; pinecone picks, and glass baubles.
            </p>

            <button
              type="button"
              disabled={storage.ornamentBoxFetched || stage !== 'FETCH_TREE_BOX'}
              onClick={() => onFetchItem('ornamentBoxFetched')}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg border text-left transition-all ${
                storage.ornamentBoxFetched
                  ? 'border-emerald-700/60 bg-emerald-950/50 text-emerald-200 cursor-default'
                  : stage === 'FETCH_TREE_BOX'
                    ? 'border-amber-600/60 bg-[#291F18]/90 hover:bg-[#36281F] hover:border-amber-400 text-[#FBF7F0] cursor-pointer'
                    : 'border-stone-800 bg-stone-900/50 text-stone-500 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <PackageOpen className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-sm font-medium">Box of Lights &amp; Ornaments</div>
                  <div className="text-xs text-stone-400">
                    {stage === 'FETCH_TREE_BOX'
                      ? 'Ready to carry out'
                      : storage.ornamentBoxFetched
                        ? 'Already in living room'
                        : 'Assemble & fluff tree first'}
                  </div>
                </div>
              </div>
              {storage.ornamentBoxFetched ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                  <Check className="w-4 h-4" />
                  In Room
                </span>
              ) : (
                <span className="text-xs font-semibold text-amber-400 shrink-0">
                  {stage === 'FETCH_TREE_BOX' ? 'Bring' : 'Locked'}
                </span>
              )}
            </button>
          </section>

          {/* SHELF 3: NATIVITY CRECHE & STATUES BOX */}
          <section
            className={`rounded-xl border p-4 backdrop-blur-md transition-opacity ${
              stage === 'FETCH_NATIVITY'
                ? 'border-amber-500/60 bg-[#1B140F]/88'
                : 'border-stone-700/60 bg-[#18120E]/75 opacity-80'
            }`}
          >
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="font-display text-base font-semibold text-[#FBF7F0]">
                03. Nativity Shelf
              </h3>
              <span className="text-xs text-stone-300 tabular-nums">
                {[storage.crecheFetched, storage.nativityBoxFetched].filter(Boolean).length}/2 brought
              </span>
            </div>

            <div className="rounded-lg border border-stone-700/60 bg-[#140F0C]/85 p-2.5 mb-3 flex items-center justify-around">
              <NativityFigureSvg kind="baby_jesus" size={34} />
              <NativityFigureSvg kind="mary" size={34} />
              <NativityFigureSvg kind="joseph" size={34} />
              <NativityFigureSvg kind="magi" variant={0} size={34} />
              <NativityFigureSvg kind="camel" variant={0} size={34} />
            </div>

            <div className="space-y-2.5">
              {[
                {
                  key: 'crecheFetched' as const,
                  label: 'Wooden Nativity Creche',
                  sub: 'Hand-built cedar stable for table',
                },
                {
                  key: 'nativityBoxFetched' as const,
                  label: 'Box of Statues & Golden Hay',
                  sub: 'Baby Jesus, Mary, Joseph, animals, 3 Magi, angel & star',
                },
              ].map((item) => {
                const fetched = storage[item.key];
                const isRelevant = stage === 'FETCH_NATIVITY';
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={fetched || !isRelevant}
                    onClick={() => onFetchItem(item.key)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-left transition-all ${
                      fetched
                        ? 'border-emerald-700/60 bg-emerald-950/50 text-emerald-200 cursor-default'
                        : isRelevant
                          ? 'border-amber-600/60 bg-[#291F18]/90 hover:bg-[#36281F] hover:border-amber-400 text-[#FBF7F0] cursor-pointer'
                          : 'border-stone-800 bg-stone-900/50 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">{item.label}</div>
                      <div className="text-xs text-stone-400">{item.sub}</div>
                    </div>
                    {fetched ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                        <Check className="w-4 h-4" />
                        In Room
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-amber-400 shrink-0">
                        {isRelevant ? 'Bring' : 'Locked'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Bottom Helper Tip */}
        <div className="pt-3 border-t border-amber-200/15 flex items-center justify-between text-xs text-stone-300">
          <span>Click any available item above to carry it into the living room.</span>
          {canLeaveForStage && (
            <button
              type="button"
              onClick={onReturnToLivingRoom}
              className="text-amber-300 hover:text-amber-200 font-semibold cursor-pointer"
            >
              Continue in Living Room →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
