import React, { useState } from 'react';
import {
  Check,
  DoorOpen,
  Eye,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { NATIVITY_STATUES_CATALOG, TREE_ORNAMENT_CATALOG } from '../data/gameItems';
import {
  NativityCategory,
  NativityState,
  OrnamentCategory,
  PlacedOrnament,
  RoomView,
  StageId,
  StorageItemState,
  TreeAssemblyState,
} from '../types/game';
import { NativityFigureSvg } from './art/NativitySvg';
import { OrnamentIconSvg } from './art/OrnamentSvg';

interface WorkspaceTrayProps {
  stage: StageId;
  roomView: RoomView;
  storage: StorageItemState;
  treeState: TreeAssemblyState;
  placedOrnaments: PlacedOrnament[];
  nativityState: NativityState;
  activeOrnamentDefId: string | null;
  activeStatueId: string | null;
  isTableZoomed: boolean;
  showGuideHints: boolean;
  onSelectRoomView: (view: RoomView) => void;
  onSelectOrnamentDef: (defId: string | null) => void;
  onSelectStatue: (statueId: string | null) => void;
  onToggleTableZoom: () => void;
  onToggleGuideHints: () => void;
  onToggleLightsMode: (mode: 'steady' | 'twinkle') => void;
  onFinishTree: () => void;
  onPlaceStand: () => void;
  onPlaceSection: (section: 'bottom' | 'middle' | 'top') => void;
  onPlaceCreche: () => void;
  onAddHay: () => void;
  onAutoArrangeRemainingStatues: () => void;
  onAdmireRoom: () => void;
  onRestart: () => void;
}

export const WorkspaceTray: React.FC<WorkspaceTrayProps> = ({
  stage,
  roomView,
  storage,
  treeState,
  placedOrnaments,
  nativityState,
  activeOrnamentDefId,
  activeStatueId,
  isTableZoomed,
  showGuideHints,
  onSelectRoomView,
  onSelectOrnamentDef,
  onSelectStatue,
  onToggleTableZoom,
  onToggleGuideHints,
  onToggleLightsMode,
  onFinishTree,
  onPlaceStand,
  onPlaceSection,
  onPlaceCreche,
  onAddHay,
  onAutoArrangeRemainingStatues,
  onAdmireRoom,
  onRestart,
}) => {
  const [ornamentTab, setOrnamentTab] = useState<'all' | OrnamentCategory>('all');
  const [nativityTab, setNativityTab] = useState<'all' | NativityCategory>('all');

  const fluffedCount = treeState.fluffedZones.filter(Boolean).length;
  const lightsCount = treeState.lightSegmentsStrung.filter(Boolean).length;

  const tinselCount = placedOrnaments.filter((o) => o.category === 'tinsel').length;
  const starCount = placedOrnaments.filter((o) => o.category === 'star').length;
  const pickCount = placedOrnaments.filter((o) => o.category === 'pick').length;
  const baubleCount = placedOrnaments.filter((o) => o.category === 'bauble').length;
  const treeEssentialsMet =
    tinselCount >= 1 && starCount >= 1 && pickCount >= 2 && baubleCount >= 5;

  const placedStatueCount = nativityState.placedStatues.length;
  const totalStatues = NATIVITY_STATUES_CATALOG.length;

  return (
    <aside className="flex flex-col h-full rounded-xl border border-amber-900/35 bg-[#201914] p-5 shadow-xl overflow-hidden">
      {/* Stage Stepper Header */}
      <div className="pb-3.5 border-b border-amber-900/25">
        <div className="flex items-center justify-between gap-2 text-xs text-amber-400/90 font-medium">
          <span>
            {stage === 'FETCH_TREE' && 'Step 1 of 7 · Storage Room'}
            {stage === 'ASSEMBLE_FLUFF_TREE' && 'Step 2 of 7 · Tree Setup'}
            {stage === 'FETCH_TREE_BOX' && 'Step 3 of 7 · Storage Room'}
            {stage === 'STRING_LIGHTS' && 'Step 4 of 7 · Tree Lights'}
            {stage === 'TRIM_TREE' && 'Step 5 of 7 · Tree Trimming'}
            {stage === 'FETCH_NATIVITY' && 'Step 6 of 7 · Storage Room'}
            {stage === 'PLACE_CRECHE_AND_HAY' && 'Step 7 of 7 · Creche & Hay'}
            {stage === 'ARRANGE_NATIVITY' && 'Step 7 of 7 · Nativity Statues'}
            {stage === 'ROOM_COMPLETE' && 'Living Room Decorated'}
          </span>
          <span className="text-stone-400 tabular-nums">
            {stage === 'ROOM_COMPLETE'
              ? '100%'
              : stage === 'ARRANGE_NATIVITY'
                ? `${Math.round(72 + (placedStatueCount / totalStatues) * 28)}%`
                : stage === 'PLACE_CRECHE_AND_HAY'
                  ? '68%'
                  : stage === 'FETCH_NATIVITY'
                    ? '62%'
                    : stage === 'TRIM_TREE'
                      ? '50%'
                      : stage === 'STRING_LIGHTS'
                        ? '36%'
                        : stage === 'FETCH_TREE_BOX'
                          ? '28%'
                          : stage === 'ASSEMBLE_FLUFF_TREE'
                            ? '16%'
                            : '5%'}
          </span>
        </div>

        <h2 className="font-display text-xl font-semibold text-[#FBF7F0] mt-1">
          {stage === 'FETCH_TREE' && 'Fetch the Christmas Tree'}
          {stage === 'ASSEMBLE_FLUFF_TREE' && 'Assemble & Fluff the Tree'}
          {stage === 'FETCH_TREE_BOX' && 'Fetch the Ornament Box'}
          {stage === 'STRING_LIGHTS' && 'String the Fairy Lights'}
          {stage === 'TRIM_TREE' && 'Trim with Tinsel, Stars, Picks & Baubles'}
          {stage === 'FETCH_NATIVITY' && 'Fetch the Nativity Set'}
          {stage === 'PLACE_CRECHE_AND_HAY' && 'Set Up the Creche & Fill Hay'}
          {stage === 'ARRANGE_NATIVITY' && 'Arrange the 25 Nativity Statues'}
          {stage === 'ROOM_COMPLETE' && 'Christmas Living Room Complete'}
        </h2>
      </div>

      {/* Main Scrollable Stage Content */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-0.5">
        {/* FETCH STAGES (1, 3, 6) */}
        {(stage === 'FETCH_TREE' || stage === 'FETCH_TREE_BOX' || stage === 'FETCH_NATIVITY') && (
          <div className="space-y-4">
            <p className="text-sm text-stone-300 leading-relaxed">
              {stage === 'FETCH_TREE' &&
                'Head into the storage room to bring out the tree stand and the three packed tree sections.'}
              {stage === 'FETCH_TREE_BOX' &&
                'Now that your tree is assembled and fluffed, go to the storage room to bring out the box of lights, baubles, tinsels, stars, and picks.'}
              {stage === 'FETCH_NATIVITY' &&
                'The tree looks wonderful! Visit the storage room once more to bring out the wooden nativity creche and the box of statues and hay.'}
            </p>

            {roomView === 'LIVING_ROOM' ? (
              <button
                type="button"
                onClick={() => onSelectRoomView('STORAGE_ROOM')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                <DoorOpen className="w-4 h-4" />
                <span>Go to Storage Room</span>
              </button>
            ) : (
              <div className="rounded-lg border border-amber-700/40 bg-amber-950/20 p-3.5 text-xs text-amber-200 leading-relaxed">
                You are inside the Storage Room. Click the highlighted items on the shelves to bring them into the living room.
              </div>
            )}

            {/* Live Bring Checklist */}
            <div className="space-y-2 pt-2">
              {stage === 'FETCH_TREE' &&
                [
                  { label: 'Tree Stand & Skirt', done: storage.treeStandFetched },
                  { label: 'Bottom Tree Section', done: storage.treeBottomFetched },
                  { label: 'Middle Tree Section', done: storage.treeMiddleFetched },
                  { label: 'Top Tree Section', done: storage.treeTopFetched },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between text-sm py-1.5 border-b border-stone-800/80"
                  >
                    <span className={row.done ? 'text-emerald-300' : 'text-stone-400'}>
                      {row.label}
                    </span>
                    <span className="text-xs font-medium tabular-nums text-stone-400">
                      {row.done ? 'In Room' : 'In Storage'}
                    </span>
                  </div>
                ))}

              {stage === 'FETCH_TREE_BOX' && (
                <div className="flex items-center justify-between text-sm py-1.5 border-b border-stone-800/80">
                  <span className={storage.ornamentBoxFetched ? 'text-emerald-300' : 'text-stone-400'}>
                    Box of Baubles, Tinsels, Stars &amp; Picks
                  </span>
                  <span className="text-xs font-medium text-stone-400">
                    {storage.ornamentBoxFetched ? 'In Room' : 'In Storage'}
                  </span>
                </div>
              )}

              {stage === 'FETCH_NATIVITY' &&
                [
                  { label: 'Wooden Nativity Creche', done: storage.crecheFetched },
                  { label: 'Box of 25 Statues & Hay', done: storage.nativityBoxFetched },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between text-sm py-1.5 border-b border-stone-800/80"
                  >
                    <span className={row.done ? 'text-emerald-300' : 'text-stone-400'}>
                      {row.label}
                    </span>
                    <span className="text-xs font-medium text-stone-400">
                      {row.done ? 'In Room' : 'In Storage'}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* STAGE 2: ASSEMBLE & FLUFF TREE */}
        {stage === 'ASSEMBLE_FLUFF_TREE' && (
          <div className="space-y-4">
            <p className="text-sm text-stone-300 leading-relaxed">
              {!treeState.standPlaced || !treeState.bottomPlaced || !treeState.middlePlaced || !treeState.topPlaced
                ? 'Click the dashed outlines in the living room corner (or use the buttons below) to place the stand and stack the 3 tree sections.'
                : 'Now click each "Fluff" marker on the compressed pine branches so they open into full evergreen boughs.'}
            </p>

            <div className="space-y-2">
              <button
                type="button"
                disabled={treeState.standPlaced}
                onClick={onPlaceStand}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                  treeState.standPlaced
                    ? 'border-emerald-800/50 bg-emerald-950/25 text-emerald-300 cursor-default'
                    : 'border-amber-600/60 bg-[#2C221A] hover:bg-[#382B21] text-[#FBF7F0] cursor-pointer'
                }`}
              >
                <span>1. Place Tree Stand</span>
                {treeState.standPlaced ? <Check className="w-4 h-4" /> : <span className="text-xs text-amber-400">Place</span>}
              </button>

              <button
                type="button"
                disabled={!treeState.standPlaced || treeState.bottomPlaced}
                onClick={() => onPlaceSection('bottom')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                  treeState.bottomPlaced
                    ? 'border-emerald-800/50 bg-emerald-950/25 text-emerald-300 cursor-default'
                    : treeState.standPlaced
                      ? 'border-amber-600/60 bg-[#2C221A] hover:bg-[#382B21] text-[#FBF7F0] cursor-pointer'
                      : 'border-stone-800 bg-stone-900/40 text-stone-500 cursor-not-allowed'
                }`}
              >
                <span>2. Attach Bottom Section</span>
                {treeState.bottomPlaced ? <Check className="w-4 h-4" /> : <span className="text-xs text-amber-400">Attach</span>}
              </button>

              <button
                type="button"
                disabled={!treeState.bottomPlaced || treeState.middlePlaced}
                onClick={() => onPlaceSection('middle')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                  treeState.middlePlaced
                    ? 'border-emerald-800/50 bg-emerald-950/25 text-emerald-300 cursor-default'
                    : treeState.bottomPlaced
                      ? 'border-amber-600/60 bg-[#2C221A] hover:bg-[#382B21] text-[#FBF7F0] cursor-pointer'
                      : 'border-stone-800 bg-stone-900/40 text-stone-500 cursor-not-allowed'
                }`}
              >
                <span>3. Attach Middle Section</span>
                {treeState.middlePlaced ? <Check className="w-4 h-4" /> : <span className="text-xs text-amber-400">Attach</span>}
              </button>

              <button
                type="button"
                disabled={!treeState.middlePlaced || treeState.topPlaced}
                onClick={() => onPlaceSection('top')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                  treeState.topPlaced
                    ? 'border-emerald-800/50 bg-emerald-950/25 text-emerald-300 cursor-default'
                    : treeState.middlePlaced
                      ? 'border-amber-600/60 bg-[#2C221A] hover:bg-[#382B21] text-[#FBF7F0] cursor-pointer'
                      : 'border-stone-800 bg-stone-900/40 text-stone-500 cursor-not-allowed'
                }`}
              >
                <span>4. Attach Top Section</span>
                {treeState.topPlaced ? <Check className="w-4 h-4" /> : <span className="text-xs text-amber-400">Attach</span>}
              </button>
            </div>

            <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-sm">
              <span className="text-stone-300">Branches Fluffed</span>
              <span className="font-semibold tabular-nums text-amber-400">{fluffedCount}/6</span>
            </div>
          </div>
        )}

        {/* STAGE 4: STRING LIGHTS */}
        {stage === 'STRING_LIGHTS' && (
          <div className="space-y-4">
            <p className="text-sm text-stone-300 leading-relaxed">
              Click or sweep across each dashed spiral band on the tree to wrap warm fairy lights right into the boughs.
            </p>

            <div className="rounded-lg border border-stone-800 bg-[#18130F] p-3.5 flex items-center justify-between">
              <span className="text-sm text-stone-200">Strands Connected</span>
              <span className="text-base font-semibold tabular-nums text-amber-400">
                {lightsCount}/5
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-stone-400">Light Glow Style</span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#16110E] border border-stone-800">
                {(['steady', 'twinkle'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onToggleLightsMode(mode)}
                    className={`py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer ${
                      treeState.lightsMode === mode
                        ? 'bg-amber-600 text-stone-950'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 5: TRIM THE TREE */}
        {stage === 'TRIM_TREE' && (
          <div className="space-y-3.5">
            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#16110E] border border-stone-800">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'tinsel', label: 'Tinsel' },
                  { id: 'star', label: 'Stars' },
                  { id: 'pick', label: 'Picks' },
                  { id: 'bauble', label: 'Baubles' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOrnamentTab(tab.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    ornamentTab === tab.id
                      ? 'bg-[#36291E] text-amber-300'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Compact Trimming Checklist */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-400 tabular-nums">
              <span className={tinselCount >= 1 ? 'text-emerald-400' : ''}>
                Tinsel {tinselCount}/1+
              </span>
              <span aria-hidden="true">·</span>
              <span className={starCount >= 1 ? 'text-emerald-400' : ''}>
                Stars {starCount}/1+
              </span>
              <span aria-hidden="true">·</span>
              <span className={pickCount >= 2 ? 'text-emerald-400' : ''}>
                Picks {pickCount}/2+
              </span>
              <span aria-hidden="true">·</span>
              <span className={baubleCount >= 5 ? 'text-emerald-400' : ''}>
                Baubles {baubleCount}/5+
              </span>
            </div>

            <p className="text-xs text-stone-400">
              Drag across or click the tree to wrap tinsel around the boughs, then hang baubles, picks, and the star topper. Click any piece on the tree to remove it.
            </p>

            {/* Ornament Box Grid */}
            <div className="grid grid-cols-2 gap-2">
              {TREE_ORNAMENT_CATALOG.filter(
                (item) => ornamentTab === 'all' || item.category === ornamentTab
              ).map((item) => {
                const usedCount = placedOrnaments.filter((o) => o.defId === item.id).length;
                const remaining = item.maxCount - usedCount;
                const isSelected = activeOrnamentDefId === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={remaining <= 0}
                    draggable={remaining > 0}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-ornament-id', item.id);
                      onSelectOrnamentDef(item.id);
                    }}
                    onClick={() => onSelectOrnamentDef(isSelected ? null : item.id)}
                    className={`flex items-center gap-2.5 p-2 rounded-lg border text-left transition-all ${
                      remaining <= 0
                        ? 'border-stone-800/60 bg-stone-900/30 opacity-45 cursor-not-allowed'
                        : isSelected
                          ? 'border-amber-400 bg-[#36281C] shadow-sm cursor-pointer'
                          : 'border-stone-800 bg-[#18130F] hover:border-amber-700/60 hover:bg-[#271E17] cursor-pointer'
                    }`}
                  >
                    <div className="shrink-0">
                      <OrnamentIconSvg
                        category={item.category}
                        color={item.color}
                        accentColor={item.accentColor}
                        variant={item.variant}
                        defId={item.id}
                        size={32}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#FBF7F0] truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-stone-400 tabular-nums">
                        {remaining} left
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 7A: PLACE CRECHE & FILL HAY */}
        {stage === 'PLACE_CRECHE_AND_HAY' && (
          <div className="space-y-4">
            <p className="text-sm text-stone-300 leading-relaxed">
              {!nativityState.crechePlacedOnTable
                ? 'First, place the wooden nativity creche on the oak side table.'
                : 'Fill the creche floor and manger trough with golden hay before arranging the statues.'}
            </p>

            <button
              type="button"
              onClick={onToggleTableZoom}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-stone-700 bg-[#292019] hover:bg-[#342920] text-xs font-semibold text-stone-200 transition-colors cursor-pointer"
            >
              {isTableZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              <span>{isTableZoomed ? 'Show Full Living Room' : 'Zoom In on Side Table'}</span>
            </button>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={nativityState.crechePlacedOnTable}
                onClick={onPlaceCreche}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg border text-sm transition-colors ${
                  nativityState.crechePlacedOnTable
                    ? 'border-emerald-800/50 bg-emerald-950/25 text-emerald-300 cursor-default'
                    : 'border-amber-600/60 bg-[#2C221A] hover:bg-[#382B21] text-[#FBF7F0] cursor-pointer'
                }`}
              >
                <span>1. Place Creche on Side Table</span>
                {nativityState.crechePlacedOnTable ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span className="text-xs text-amber-400">Place</span>
                )}
              </button>

              <button
                type="button"
                disabled={!nativityState.crechePlacedOnTable || nativityState.hayBundlesFilled >= 3}
                onClick={onAddHay}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg border text-sm transition-colors ${
                  nativityState.hayBundlesFilled >= 3
                    ? 'border-emerald-800/50 bg-emerald-950/25 text-emerald-300 cursor-default'
                    : nativityState.crechePlacedOnTable
                      ? 'border-amber-600/60 bg-[#2C221A] hover:bg-[#382B21] text-[#FBF7F0] cursor-pointer'
                      : 'border-stone-800 bg-stone-900/40 text-stone-500 cursor-not-allowed'
                }`}
              >
                <span>2. Fill Creche with Golden Hay</span>
                <span className="text-xs font-semibold tabular-nums text-amber-400">
                  {nativityState.hayBundlesFilled}/3
                </span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 7B: ARRANGE ALL 25 NATIVITY STATUES */}
        {stage === 'ARRANGE_NATIVITY' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onToggleTableZoom}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-stone-700 bg-[#292019] hover:bg-[#342920] text-xs font-semibold text-stone-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isTableZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                <span>{isTableZoomed ? 'Full Room' : 'Zoom Table'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleGuideHints}
                className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showGuideHints
                    ? 'border-amber-500/70 bg-amber-950/40 text-amber-300'
                    : 'border-stone-700 bg-[#292019] text-stone-300 hover:bg-[#342920]'
                }`}
              >
                {showGuideHints ? 'Guides On' : 'Guides Off'}
              </button>
            </div>

            {/* Nativity Category Tabs */}
            <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#16110E] border border-stone-800">
              {(
                [
                  { id: 'all', label: `All (${totalStatues - placedStatueCount})` },
                  { id: 'holy_family', label: 'Stable' },
                  { id: 'shepherds_flock', label: 'Flock' },
                  { id: 'magi_caravan', label: 'Magi' },
                  { id: 'celestial', label: 'Sky' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setNativityTab(tab.id)}
                  className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    nativityTab === tab.id
                      ? 'bg-[#36291E] text-amber-300'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>Click or drag statue onto table</span>
              <span className="font-semibold tabular-nums text-amber-400">
                {placedStatueCount}/{totalStatues} placed
              </span>
            </div>

            {/* Statues List */}
            <div className="grid grid-cols-2 gap-2">
              {NATIVITY_STATUES_CATALOG.filter(
                (def) => nativityTab === 'all' || def.category === nativityTab
              ).map((def) => {
                const isPlaced = nativityState.placedStatues.some((s) => s.id === def.id);
                const isSelected = activeStatueId === def.id;

                return (
                  <button
                    key={def.id}
                    type="button"
                    draggable={!isPlaced}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-statue-id', def.id);
                      onSelectStatue(def.id);
                    }}
                    onClick={() => {
                      if (!isPlaced) {
                        onSelectStatue(isSelected ? null : def.id);
                      }
                    }}
                    className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all ${
                      isPlaced
                        ? 'border-emerald-800/40 bg-emerald-950/20 opacity-60 cursor-default'
                        : isSelected
                          ? 'border-amber-400 bg-[#36281C] cursor-pointer'
                          : 'border-stone-800 bg-[#18130F] hover:border-amber-700/60 hover:bg-[#271E17] cursor-pointer'
                    }`}
                  >
                    <div className="shrink-0">
                      <NativityFigureSvg
                        kind={def.kind}
                        variant={def.variant}
                        size={32}
                        flipX={def.flipX}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#FBF7F0] truncate">
                        {def.name}
                      </div>
                      <div className="text-[11px] text-stone-400">
                        {isPlaced ? 'Placed' : isSelected ? 'Click table' : 'In box'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 8: ROOM COMPLETE */}
        {stage === 'ROOM_COMPLETE' && (
          <div className="space-y-4">
            <p className="text-sm text-stone-300 leading-relaxed">
              Your living room is ready for Christmas. The tree gleams with lights, tinsel, stars, picks, and baubles, and the creche holds all 25 nativity figures nestled in golden hay.
            </p>

            <div className="rounded-lg border border-stone-800 bg-[#18130F] p-3.5 space-y-2 text-xs text-stone-300 tabular-nums">
              <div className="flex justify-between">
                <span>Tree Ornaments Hung</span>
                <span className="font-semibold text-amber-400">{placedOrnaments.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Nativity Figures Arranged</span>
                <span className="font-semibold text-emerald-400">
                  {placedStatueCount}/{totalStatues}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-stone-400">Tree Lights Mode</span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#16110E] border border-stone-800">
                {(['steady', 'twinkle'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onToggleLightsMode(mode)}
                    className={`py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer ${
                      treeState.lightsMode === mode
                        ? 'bg-amber-600 text-stone-950'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleTableZoom}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-stone-700 bg-[#292019] hover:bg-[#342920] text-xs font-semibold text-stone-200 transition-colors cursor-pointer"
            >
              {isTableZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              <span>{isTableZoomed ? 'View Full Living Room' : 'Inspect Nativity Table'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="pt-3.5 border-t border-amber-900/25 space-y-2">
        {stage === 'TRIM_TREE' && (
          <button
            type="button"
            disabled={!treeEssentialsMet}
            onClick={onFinishTree}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              treeEssentialsMet
                ? 'bg-emerald-700 hover:bg-emerald-600 text-white cursor-pointer'
                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {treeEssentialsMet ? 'Finish Tree & Get Nativity' : 'Add Required Trimmings'}
            </span>
          </button>
        )}

        {stage === 'ARRANGE_NATIVITY' && placedStatueCount < totalStatues && (
          <button
            type="button"
            onClick={onAutoArrangeRemainingStatues}
            className="w-full px-4 py-2 rounded-lg border border-amber-700/50 bg-[#2B2119] hover:bg-[#382A20] text-xs font-semibold text-amber-300 transition-colors cursor-pointer"
          >
            Auto-Arrange Remaining ({totalStatues - placedStatueCount})
          </button>
        )}

        {stage === 'ROOM_COMPLETE' && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onAdmireRoom}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Admire Room</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-stone-700 bg-[#292019] hover:bg-[#342920] text-stone-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
