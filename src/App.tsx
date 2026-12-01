import React, { useEffect, useRef, useState } from 'react';
import {
  DoorOpen,
  EyeOff,
  Home,
  ImagePlus,
  Move,
  Music,
  Pause,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LivingRoomCanvas, ScenePlacement } from './components/art/LivingRoomCanvas';
import { StorageRoomView } from './components/StorageRoomView';
import { TitleScreen } from './components/TitleScreen';
import { WorkspaceTray } from './components/WorkspaceTray';
import { NATIVITY_STATUES_CATALOG, TREE_ORNAMENT_CATALOG } from './data/gameItems';
import {
  GameScreen,
  NativityState,
  PlacedNativityStatue,
  PlacedOrnament,
  RoomView,
  StageId,
  StorageItemState,
  TreeAssemblyState,
} from './types/game';
import { orchestraPlayer, OrchestraSnapshot } from './utils/orchestraPlayer';
import { soundFX } from './utils/sound';

const INITIAL_STORAGE: StorageItemState = {
  treeStandFetched: false,
  treeBottomFetched: false,
  treeMiddleFetched: false,
  treeTopFetched: false,
  ornamentBoxFetched: false,
  crecheFetched: false,
  nativityBoxFetched: false,
};

const INITIAL_TREE: TreeAssemblyState = {
  standPlaced: false,
  bottomPlaced: false,
  middlePlaced: false,
  topPlaced: false,
  fluffedZones: [false, false, false, false, false, false],
  lightSegmentsStrung: [false, false, false, false, false],
  lightsMode: 'twinkle',
};

const INITIAL_NATIVITY: NativityState = {
  crechePlacedOnTable: false,
  hayBundlesFilled: 0,
  placedStatues: [],
};

const DEFAULT_TREE_PLACEMENT: ScenePlacement = { x: 0, y: 0, scale: 1 };
const DEFAULT_NATIVITY_PLACEMENT: ScenePlacement = { x: 980, y: 288, scale: 0.52 };

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [stage, setStage] = useState<StageId>('FETCH_TREE');
  const [roomView, setRoomView] = useState<RoomView>('LIVING_ROOM');
  const [storage, setStorage] = useState<StorageItemState>(INITIAL_STORAGE);
  const [treeState, setTreeState] = useState<TreeAssemblyState>(INITIAL_TREE);
  const [placedOrnaments, setPlacedOrnaments] = useState<PlacedOrnament[]>([]);
  const [nativityState, setNativityState] = useState<NativityState>(INITIAL_NATIVITY);

  const [activeOrnamentDefId, setActiveOrnamentDefId] = useState<string | null>('bauble_ruby');
  const [activeStatueId, setActiveStatueId] = useState<string | null>('baby_jesus');
  const [isTableZoomed, setIsTableZoomed] = useState(false);
  const [showGuideHints, setShowGuideHints] = useState(true);
  const [isAdmiring, setIsAdmiring] = useState(false);
  const [muted, setMuted] = useState(false);
  const [orchestra, setOrchestra] = useState<OrchestraSnapshot>(() =>
    orchestraPlayer.getSnapshot()
  );

  // Custom user living room photo & placement calibration
  const [customRoomUrl, setCustomRoomUrl] = useState<string | null>(null);
  const [isRepositioning, setIsRepositioning] = useState(false);
  const [treePlacement, setTreePlacement] = useState<ScenePlacement>(DEFAULT_TREE_PLACEMENT);
  const [nativityPlacement, setNativityPlacement] = useState<ScenePlacement>(
    DEFAULT_NATIVITY_PLACEMENT
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return orchestraPlayer.subscribe(setOrchestra);
  }, []);

  useEffect(() => {
    return () => {
      if (customRoomUrl) {
        URL.revokeObjectURL(customRoomUrl);
      }
    };
  }, [customRoomUrl]);

  const handleRoomPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customRoomUrl) {
      URL.revokeObjectURL(customRoomUrl);
    }
    const url = URL.createObjectURL(file);
    setCustomRoomUrl(url);
    setRoomView('LIVING_ROOM');
    setIsTableZoomed(false);
    setIsRepositioning(true);
    e.target.value = '';
  };

  const handleResetRoomPhoto = () => {
    if (customRoomUrl) {
      URL.revokeObjectURL(customRoomUrl);
    }
    setCustomRoomUrl(null);
    setTreePlacement(DEFAULT_TREE_PLACEMENT);
    setNativityPlacement(DEFAULT_NATIVITY_PLACEMENT);
    setIsRepositioning(false);
  };

  const handleStartDecorating = () => {
    setScreen('PLAYING');
    if (orchestra.status === 'idle') {
      void orchestraPlayer.play(0);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    soundFX.muted = next;
    orchestraPlayer.setMuted(next);
    setMuted(next);
  };

  const resetGame = () => {
    setScreen('PLAYING');
    setStage('FETCH_TREE');
    setRoomView('LIVING_ROOM');
    setStorage(INITIAL_STORAGE);
    setTreeState(INITIAL_TREE);
    setPlacedOrnaments([]);
    setNativityState(INITIAL_NATIVITY);
    setActiveOrnamentDefId('bauble_ruby');
    setActiveStatueId('baby_jesus');
    setIsTableZoomed(false);
    setShowGuideHints(true);
    setIsAdmiring(false);
    setIsRepositioning(false);
  };

  const handleFetchStorageItem = (key: keyof StorageItemState) => {
    soundFX.playStoragePickup();
    setStorage((prev) => {
      const next = { ...prev, [key]: true };

      if (
        stage === 'FETCH_TREE' &&
        next.treeStandFetched &&
        next.treeBottomFetched &&
        next.treeMiddleFetched &&
        next.treeTopFetched
      ) {
        soundFX.playStageChime();
        setStage('ASSEMBLE_FLUFF_TREE');
      } else if (stage === 'FETCH_TREE_BOX' && next.ornamentBoxFetched) {
        soundFX.playStageChime();
        setStage('STRING_LIGHTS');
      } else if (
        stage === 'FETCH_NATIVITY' &&
        next.crecheFetched &&
        next.nativityBoxFetched
      ) {
        soundFX.playStageChime();
        setStage('PLACE_CRECHE_AND_HAY');
      }

      return next;
    });
  };

  const handlePlaceStand = () => {
    if (treeState.standPlaced || !storage.treeStandFetched) return;
    soundFX.playAssembleWood();
    setTreeState((prev) => ({ ...prev, standPlaced: true }));
  };

  const handlePlaceSection = (section: 'bottom' | 'middle' | 'top') => {
    soundFX.playAssembleWood();
    setTreeState((prev) => {
      if (section === 'bottom' && prev.standPlaced && !prev.bottomPlaced) {
        return { ...prev, bottomPlaced: true };
      }
      if (section === 'middle' && prev.bottomPlaced && !prev.middlePlaced) {
        return { ...prev, middlePlaced: true };
      }
      if (section === 'top' && prev.middlePlaced && !prev.topPlaced) {
        return { ...prev, topPlaced: true };
      }
      return prev;
    });
  };

  const handleFluffZone = (zoneIndex: number) => {
    soundFX.playFluffBranch();
    setTreeState((prev) => {
      if (prev.fluffedZones[zoneIndex]) return prev;
      const nextFluffed = [...prev.fluffedZones];
      nextFluffed[zoneIndex] = true;
      const allFluffed = nextFluffed.every(Boolean);
      if (allFluffed) {
        soundFX.playStageChime();
        setStage('FETCH_TREE_BOX');
      }
      return { ...prev, fluffedZones: nextFluffed };
    });
  };

  const handleStringLightSegment = (segmentIndex: number) => {
    soundFX.playLightBulb(segmentIndex);
    setTreeState((prev) => {
      if (prev.lightSegmentsStrung[segmentIndex]) return prev;
      const nextLights = [...prev.lightSegmentsStrung];
      nextLights[segmentIndex] = true;
      if (nextLights.every(Boolean)) {
        soundFX.playStageChime();
        setStage('TRIM_TREE');
      }
      return { ...prev, lightSegmentsStrung: nextLights };
    });
  };

  const handlePlaceOrnamentAt = (
    defId: string,
    x: number,
    y: number,
    wrapData?: { wrapStartY: number; wrapEndY: number }
  ) => {
    const def = TREE_ORNAMENT_CATALOG.find((d) => d.id === defId);
    if (!def) return;

    setPlacedOrnaments((prev) => {
      const used = prev.filter((o) => o.defId === defId).length;
      if (used >= def.maxCount) return prev;

      soundFX.playOrnamentPlace();
      const instance: PlacedOrnament = {
        instanceId: `${defId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        defId: def.id,
        category: def.category,
        name: def.name,
        color: def.color,
        accentColor: def.accentColor,
        variant: def.variant,
        x,
        y,
        wrapStartY: wrapData?.wrapStartY,
        wrapEndY: wrapData?.wrapEndY,
      };

      if (used + 1 >= def.maxCount && activeOrnamentDefId === defId) {
        const nextAvail = TREE_ORNAMENT_CATALOG.find((candidate) => {
          if (candidate.id === defId) return false;
          const cUsed = prev.filter((o) => o.defId === candidate.id).length;
          return cUsed < candidate.maxCount;
        });
        setActiveOrnamentDefId(nextAvail ? nextAvail.id : null);
      }

      return [...prev, instance];
    });
  };

  const handleRemoveOrnament = (instanceId: string) => {
    setPlacedOrnaments((prev) => prev.filter((o) => o.instanceId !== instanceId));
  };

  const handleFinishTree = () => {
    soundFX.playStageChime();
    setStage('FETCH_NATIVITY');
  };

  const handlePlaceCreche = () => {
    if (nativityState.crechePlacedOnTable || !storage.crecheFetched) return;
    soundFX.playAssembleWood();
    setNativityState((prev) => ({ ...prev, crechePlacedOnTable: true }));
    if (!customRoomUrl) {
      setIsTableZoomed(true);
    }
  };

  const handleAddHay = () => {
    if (!nativityState.crechePlacedOnTable || nativityState.hayBundlesFilled >= 3) return;
    soundFX.playHayFill();
    setNativityState((prev) => {
      const nextHay = Math.min(3, prev.hayBundlesFilled + 1);
      if (nextHay === 3) {
        soundFX.playStageChime();
        setStage('ARRANGE_NATIVITY');
        setActiveStatueId('baby_jesus');
      }
      return { ...prev, hayBundlesFilled: nextHay };
    });
  };

  const handlePlaceOrMoveStatue = (statueId: string, x: number, y: number) => {
    setNativityState((prev) => {
      const exists = prev.placedStatues.some((s) => s.id === statueId);
      let nextPlaced: PlacedNativityStatue[];
      if (exists) {
        nextPlaced = prev.placedStatues.map((s) => (s.id === statueId ? { ...s, x, y } : s));
      } else {
        soundFX.playStatuePlace();
        nextPlaced = [...prev.placedStatues, { id: statueId, x, y }];

        const nextUnplaced = NATIVITY_STATUES_CATALOG.find(
          (def) => def.id !== statueId && !nextPlaced.some((p) => p.id === def.id)
        );
        setActiveStatueId(nextUnplaced ? nextUnplaced.id : null);

        if (nextPlaced.length === NATIVITY_STATUES_CATALOG.length) {
          soundFX.playFinaleChime();
          setStage('ROOM_COMPLETE');
          setIsTableZoomed(false);
        }
      }
      return { ...prev, placedStatues: nextPlaced };
    });
  };

  const handleAutoArrangeRemainingStatues = () => {
    soundFX.playFinaleChime();
    setNativityState((prev) => {
      const existingIds = new Set(prev.placedStatues.map((s) => s.id));
      const remaining = NATIVITY_STATUES_CATALOG.filter((def) => !existingIds.has(def.id)).map(
        (def) => ({
          id: def.id,
          x: def.idealX,
          y: def.idealY,
        })
      );
      return {
        ...prev,
        placedStatues: [...prev.placedStatues, ...remaining],
      };
    });
    setActiveStatueId(null);
    setStage('ROOM_COMPLETE');
    setIsTableZoomed(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#14100D] text-[#FBF7F0]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleRoomPhotoUpload}
      />

      {/* Top Navigation Bar (3-zone contract) */}
      <header className="flex items-center justify-between gap-8 px-6 py-3.5 border-b border-amber-900/30 bg-[#18130F]">
        {/* Zone 1: Wordmark */}
        <span className="font-display text-lg font-semibold tracking-tight text-[#FBF7F0] whitespace-nowrap shrink-0">
          Hearthside Christmas
        </span>

        {/* Zone 2: Concise single-line links */}
        {screen === 'PLAYING' ? (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-300">
            <button
              type="button"
              onClick={() => {
                setIsAdmiring(false);
                setRoomView('LIVING_ROOM');
              }}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                roomView === 'LIVING_ROOM'
                  ? 'text-amber-400 underline underline-offset-4'
                  : 'hover:text-[#FBF7F0]'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Living Room</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdmiring(false);
                setRoomView('STORAGE_ROOM');
              }}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                roomView === 'STORAGE_ROOM'
                  ? 'text-amber-400 underline underline-offset-4'
                  : 'hover:text-[#FBF7F0]'
              }`}
            >
              <DoorOpen className="w-4 h-4" />
              <span>Storage Room</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 hover:text-[#FBF7F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{customRoomUrl ? 'Change Photo' : 'My Room Photo'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRoomView('LIVING_ROOM');
                setIsTableZoomed(false);
                setIsRepositioning((r) => !r);
              }}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isRepositioning
                  ? 'text-amber-400 underline underline-offset-4'
                  : 'hover:text-[#FBF7F0]'
              }`}
            >
              <Move className="w-4 h-4" />
              <span>{isRepositioning ? 'Done Moving' : 'Move Tree/Table'}</span>
            </button>
            <div className="inline-flex items-center gap-1.5 border-l border-amber-900/35 pl-5 whitespace-nowrap shrink-0">
              <button
                type="button"
                onClick={() => orchestraPlayer.togglePlay()}
                title={orchestra.trackSubtitle}
                className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  orchestra.status === 'playing' || orchestra.status === 'loading'
                    ? 'text-amber-300 hover:text-amber-200'
                    : 'text-stone-300 hover:text-[#FBF7F0]'
                }`}
              >
                {orchestra.status === 'playing' ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Music className="w-3.5 h-3.5" />
                )}
                <span>
                  {orchestra.status === 'loading'
                    ? 'Tuning Orchestra...'
                    : orchestra.status === 'playing'
                      ? orchestra.trackTitle
                      : `Play ${orchestra.trackTitle}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => orchestraPlayer.nextTrack()}
                title="Next Christmas orchestra piece"
                aria-label="Next Christmas orchestra piece"
                className="p-1 text-stone-400 hover:text-amber-300 transition-colors cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex items-center gap-1.5 hover:text-[#FBF7F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{muted ? 'Muted' : 'Sound'}</span>
            </button>
          </nav>
        ) : (
          <div />
        )}

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {screen === 'TITLE' ? (
            <button
              type="button"
              onClick={handleStartDecorating}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Decorating
            </button>
          ) : (
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      {screen === 'TITLE' ? (
        <TitleScreen onStart={handleStartDecorating} />
      ) : (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-6 py-5 flex flex-col gap-4">
          {/* Mobile Quick Switcher */}
          <div className="flex md:hidden items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#201914] border border-amber-900/30">
              <button
                type="button"
                onClick={() => setRoomView('LIVING_ROOM')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                  roomView === 'LIVING_ROOM' ? 'bg-amber-600 text-stone-950' : 'text-stone-300'
                }`}
              >
                Living Room
              </button>
              <button
                type="button"
                onClick={() => setRoomView('STORAGE_ROOM')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                  roomView === 'STORAGE_ROOM' ? 'bg-amber-600 text-stone-950' : 'text-stone-300'
                }`}
              >
                Storage
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => orchestraPlayer.togglePlay()}
                aria-label={orchestra.status === 'playing' ? 'Pause orchestra' : 'Play orchestra'}
                className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border text-xs font-medium ${
                  orchestra.status === 'playing'
                    ? 'border-amber-600/60 bg-[#2C221A] text-amber-300'
                    : 'border-stone-700 bg-[#201914] text-stone-200'
                }`}
              >
                {orchestra.status === 'playing' ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Music className="w-3.5 h-3.5" />
                )}
                <span className="max-w-[96px] truncate">{orchestra.trackTitle}</span>
              </button>
              <button
                type="button"
                onClick={() => orchestraPlayer.nextTrack()}
                aria-label="Next Christmas orchestra piece"
                className="p-2 rounded-lg border border-stone-700 bg-[#201914] text-stone-200"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload your living room photo"
                className="p-2 rounded-lg border border-stone-700 bg-[#201914] text-stone-200"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                className="p-2 rounded-lg border border-stone-700 bg-[#201914] text-stone-200"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Repositioning & Scale Calibration Bar (shown when Move Tree/Table is active) */}
          {isRepositioning && roomView === 'LIVING_ROOM' && (
            <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5 rounded-xl border border-amber-600/40 bg-[#201914] text-xs">
              <div className="flex flex-wrap items-center gap-5">
                <label className="inline-flex items-center gap-2 text-stone-200">
                  <span>Tree Size</span>
                  <input
                    type="range"
                    min="0.55"
                    max="1.35"
                    step="0.05"
                    value={treePlacement.scale}
                    onChange={(e) =>
                      setTreePlacement((p) => ({ ...p, scale: parseFloat(e.target.value) }))
                    }
                    className="accent-amber-500 w-24"
                  />
                </label>
                <label className="inline-flex items-center gap-2 text-stone-200">
                  <span>Nativity Size</span>
                  <input
                    type="range"
                    min="0.35"
                    max="1.15"
                    step="0.03"
                    value={nativityPlacement.scale}
                    onChange={(e) =>
                      setNativityPlacement((p) => ({ ...p, scale: parseFloat(e.target.value) }))
                    }
                    className="accent-amber-500 w-24"
                  />
                </label>
              </div>
              <div className="flex items-center gap-3">
                {customRoomUrl && (
                  <button
                    type="button"
                    onClick={handleResetRoomPhoto}
                    className="text-stone-300 hover:text-white underline cursor-pointer"
                  >
                    Use Default Room
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsRepositioning(false)}
                  className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          <div
            className={`grid grid-cols-1 ${
              isAdmiring ? 'lg:grid-cols-1' : 'lg:grid-cols-12'
            } gap-5 items-stretch flex-1`}
          >
            {/* Primary Room Viewport */}
            <div className={`${isAdmiring ? 'col-span-1' : 'lg:col-span-8 xl:col-span-9'} flex flex-col`}>
              {roomView === 'STORAGE_ROOM' ? (
                <StorageRoomView
                  stage={stage}
                  storage={storage}
                  onFetchItem={handleFetchStorageItem}
                  onReturnToLivingRoom={() => setRoomView('LIVING_ROOM')}
                />
              ) : (
                <div className="relative flex-1 flex flex-col">
                  <LivingRoomCanvas
                    stage={stage}
                    storage={storage}
                    treeState={treeState}
                    placedOrnaments={placedOrnaments}
                    nativityState={nativityState}
                    activeOrnamentDefId={activeOrnamentDefId}
                    activeStatueId={activeStatueId}
                    isTableZoomed={isTableZoomed}
                    showGuideHints={showGuideHints}
                    customRoomUrl={customRoomUrl}
                    isRepositioning={isRepositioning}
                    treePlacement={treePlacement}
                    nativityPlacement={nativityPlacement}
                    onChangeTreePlacement={setTreePlacement}
                    onChangeNativityPlacement={setNativityPlacement}
                    onPlaceStand={handlePlaceStand}
                    onPlaceSection={handlePlaceSection}
                    onFluffZone={handleFluffZone}
                    onStringLightSegment={handleStringLightSegment}
                    onPlaceOrnamentAt={handlePlaceOrnamentAt}
                    onRemoveOrnament={handleRemoveOrnament}
                    onPlaceCreche={handlePlaceCreche}
                    onAddHay={handleAddHay}
                    onPlaceOrMoveStatue={handlePlaceOrMoveStatue}
                  />

                  {isAdmiring && (
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-stone-300 font-display">
                        Merry Christmas · Living Room Preview
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAdmiring(false)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-700 bg-[#201914] hover:bg-[#2C221A] text-xs font-semibold text-stone-200 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Show Decorating Panel</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right-Hand Decorating Tray */}
            {!isAdmiring && (
              <div className="lg:col-span-4 xl:col-span-3 flex flex-col max-h-[72vh] lg:max-h-[calc(100vh-7.5rem)]">
                <WorkspaceTray
                  stage={stage}
                  roomView={roomView}
                  storage={storage}
                  treeState={treeState}
                  placedOrnaments={placedOrnaments}
                  nativityState={nativityState}
                  activeOrnamentDefId={activeOrnamentDefId}
                  activeStatueId={activeStatueId}
                  isTableZoomed={isTableZoomed}
                  showGuideHints={showGuideHints}
                  onSelectRoomView={setRoomView}
                  onSelectOrnamentDef={setActiveOrnamentDefId}
                  onSelectStatue={setActiveStatueId}
                  onToggleTableZoom={() => setIsTableZoomed((z) => !z)}
                  onToggleGuideHints={() => setShowGuideHints((g) => !g)}
                  onToggleLightsMode={(mode) =>
                    setTreeState((prev) => ({ ...prev, lightsMode: mode }))
                  }
                  onFinishTree={handleFinishTree}
                  onPlaceStand={handlePlaceStand}
                  onPlaceSection={handlePlaceSection}
                  onPlaceCreche={handlePlaceCreche}
                  onAddHay={handleAddHay}
                  onAutoArrangeRemainingStatues={handleAutoArrangeRemainingStatues}
                  onAdmireRoom={() => {
                    setRoomView('LIVING_ROOM');
                    setIsTableZoomed(false);
                    setIsAdmiring(true);
                  }}
                  onRestart={resetGame}
                />
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
