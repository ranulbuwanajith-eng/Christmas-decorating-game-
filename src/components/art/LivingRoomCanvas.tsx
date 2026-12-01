import React, { useRef, useState } from 'react';
import {
  NativityState,
  PlacedOrnament,
  StageId,
  StorageItemState,
  TreeAssemblyState,
} from '../../types/game';
import { NativityLayer } from './NativityLayer';
import { getTreeHalfWidth, TinselDragPreview, TREE_CENTER_X, TreeLayer } from './TreeLayer';

export interface ScenePlacement {
  x: number;
  y: number;
  scale: number;
}

interface LivingRoomCanvasProps {
  stage: StageId;
  storage: StorageItemState;
  treeState: TreeAssemblyState;
  placedOrnaments: PlacedOrnament[];
  nativityState: NativityState;
  activeOrnamentDefId: string | null;
  activeStatueId: string | null;
  isTableZoomed: boolean;
  showGuideHints: boolean;
  customRoomUrl: string | null;
  isRepositioning: boolean;
  treePlacement: ScenePlacement;
  nativityPlacement: ScenePlacement;
  onChangeTreePlacement: (next: ScenePlacement) => void;
  onChangeNativityPlacement: (next: ScenePlacement) => void;
  onPlaceStand: () => void;
  onPlaceSection: (section: 'bottom' | 'middle' | 'top') => void;
  onFluffZone: (zoneIndex: number) => void;
  onStringLightSegment: (segmentIndex: number) => void;
  onPlaceOrnamentAt: (
    defId: string,
    x: number,
    y: number,
    wrapData?: { wrapStartY: number; wrapEndY: number }
  ) => void;
  onRemoveOrnament: (instanceId: string) => void;
  onPlaceCreche: () => void;
  onAddHay: () => void;
  onPlaceOrMoveStatue: (statueId: string, x: number, y: number) => void;
}

const DEFAULT_ROOM_IMG = '/src/assets/images/living_room_twilight_1796104619368.jpg';
const DEFAULT_TABLE_IMG = '/src/assets/images/nativity_table_level_closeup_1796105196367.jpg';

const ZOOM_NATIVITY_X = 115;
const ZOOM_NATIVITY_Y = 56;
const ZOOM_NATIVITY_SCALE = 1.88;

/** Clamp a tree-local click/drop point cleanly inside the real Fraser fir canopy */
function clampToTreeCanopy(rawX: number, rawY: number): { x: number; y: number } {
  const clampedY = Math.max(176, Math.min(538, rawY));
  const maxHalfWidth = Math.max(12, getTreeHalfWidth(clampedY) - 6);
  const dx = rawX - TREE_CENTER_X;
  const clampedDx = Math.max(-maxHalfWidth, Math.min(maxHalfWidth, dx));
  return {
    x: Math.round(TREE_CENTER_X + clampedDx),
    y: Math.round(clampedY),
  };
}

export const LivingRoomCanvas: React.FC<LivingRoomCanvasProps> = ({
  stage,
  storage,
  treeState,
  placedOrnaments,
  nativityState,
  activeOrnamentDefId,
  activeStatueId,
  isTableZoomed,
  showGuideHints,
  customRoomUrl,
  isRepositioning,
  treePlacement,
  nativityPlacement,
  onChangeTreePlacement,
  onChangeNativityPlacement,
  onPlaceStand,
  onPlaceSection,
  onFluffZone,
  onStringLightSegment,
  onPlaceOrnamentAt,
  onRemoveOrnament,
  onPlaceCreche,
  onAddHay,
  onPlaceOrMoveStatue,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingStatueId, setDraggingStatueId] = useState<string | null>(null);
  const [draggingAnchor, setDraggingAnchor] = useState<'tree' | 'nativity' | null>(null);
  const [tinselDragPreview, setTinselDragPreview] = useState<TinselDragPreview | null>(null);
  const dragStartRef = useRef<{ svgX: number; svgY: number; origX: number; origY: number } | null>(null);
  const tinselDragStartRef = useRef<{ x: number; y: number; defId: string } | null>(null);
  const wrappingLightsRef = useRef(false);
  const justDraggedRef = useRef(false);

  const activeRoomImage = isTableZoomed
    ? DEFAULT_TABLE_IMG
    : customRoomUrl || DEFAULT_ROOM_IMG;

  const clientToSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const toTreeCoords = (svgX: number, svgY: number) => ({
    x: (svgX - treePlacement.x) / treePlacement.scale,
    y: (svgY - treePlacement.y) / treePlacement.scale,
  });

  const isInsideTreeZone = (localX: number, localY: number) =>
    localX >= 80 && localX <= 396 && localY >= 135 && localY <= 560;

  const toNativityCoords = (svgX: number, svgY: number, statueId?: string | null) => {
    const offX = isTableZoomed ? ZOOM_NATIVITY_X : nativityPlacement.x;
    const offY = isTableZoomed ? ZOOM_NATIVITY_Y : nativityPlacement.y;
    const sc = isTableZoomed ? ZOOM_NATIVITY_SCALE : nativityPlacement.scale;
    const nx = (svgX - offX) / sc;
    const ny = (svgY - offY) / sc;
    const isRoofStar = statueId === 'star_of_bethlehem';
    return {
      x: Math.max(34, Math.min(526, Math.round(nx))),
      y: isRoofStar
        ? Math.max(78, Math.min(132, Math.round(ny)))
        : Math.max(232, Math.min(270, Math.round(ny))),
    };
  };

  const handlePlaceOrnament = (defId: string, svgX: number, svgY: number) => {
    const local = toTreeCoords(svgX, svgY);
    if (defId.startsWith('tinsel_')) {
      const clampedY = Math.max(190, Math.min(525, Math.round(local.y)));
      onPlaceOrnamentAt(defId, TREE_CENTER_X, clampedY, {
        wrapStartY: Math.max(178, clampedY - 16),
        wrapEndY: Math.min(538, clampedY + 16),
      });
      return;
    }
    if (defId === 'star_topper') {
      onPlaceOrnamentAt(defId, TREE_CENTER_X, 152);
      return;
    }
    const { x, y } = clampToTreeCanopy(local.x, local.y);
    onPlaceOrnamentAt(defId, x, y);
  };

  const getLightZoneFromLocalY = (localY: number): number | null => {
    if (localY < 175 || localY > 550) return null;
    if (localY < 245) return 0;
    if (localY < 315) return 1;
    if (localY < 391) return 2;
    if (localY < 467) return 3;
    return 4;
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (isRepositioning || isTableZoomed) return;
    const coords = clientToSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    const local = toTreeCoords(coords.x, coords.y);
    if (!isInsideTreeZone(local.x, local.y)) return;

    if (stage === 'STRING_LIGHTS') {
      wrappingLightsRef.current = true;
      const zone = getLightZoneFromLocalY(local.y);
      if (zone !== null && !treeState.lightSegmentsStrung[zone]) {
        onStringLightSegment(zone);
      }
      return;
    }

    if (stage === 'TRIM_TREE' && activeOrnamentDefId?.startsWith('tinsel_')) {
      tinselDragStartRef.current = {
        x: local.x,
        y: Math.max(178, Math.min(538, Math.round(local.y))),
        defId: activeOrnamentDefId,
      };
    }
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isRepositioning) return;
    if (justDraggedRef.current) {
      justDraggedRef.current = false;
      return;
    }
    if (draggingStatueId) return;

    const coords = clientToSvgCoords(e.clientX, e.clientY);
    if (!coords) return;

    if (stage === 'TRIM_TREE' && activeOrnamentDefId && !isTableZoomed) {
      if (activeOrnamentDefId.startsWith('tinsel_')) {
        // Handled cleanly in pointerUp so click & drag-wrap both work without double placement
        return;
      }
      const local = toTreeCoords(coords.x, coords.y);
      if (isInsideTreeZone(local.x, local.y)) {
        handlePlaceOrnament(activeOrnamentDefId, coords.x, coords.y);
      }
      return;
    }

    if (
      stage === 'ARRANGE_NATIVITY' &&
      activeStatueId &&
      nativityState.crechePlacedOnTable &&
      nativityState.hayBundlesFilled >= 3
    ) {
      const natBoundsX = nativityPlacement.x;
      const natBoundsY = nativityPlacement.y;
      const natWidth = 560 * nativityPlacement.scale;
      const natHeight = 380 * nativityPlacement.scale;

      if (
        isTableZoomed ||
        (coords.x >= natBoundsX - 20 &&
          coords.x <= natBoundsX + natWidth + 20 &&
          coords.y >= natBoundsY - 20 &&
          coords.y <= natBoundsY + natHeight + 20)
      ) {
        const { x, y } = toNativityCoords(coords.x, coords.y, activeStatueId);
        onPlaceOrMoveStatue(activeStatueId, x, y);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<SVGSVGElement>) => {
    if (stage === 'TRIM_TREE' || stage === 'ARRANGE_NATIVITY') {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDrop = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    const coords = clientToSvgCoords(e.clientX, e.clientY);
    if (!coords) return;

    const ornamentDefId = e.dataTransfer.getData('application/x-ornament-id');
    if (ornamentDefId && stage === 'TRIM_TREE') {
      handlePlaceOrnament(ornamentDefId, coords.x, coords.y);
      return;
    }

    const statueId = e.dataTransfer.getData('application/x-statue-id');
    if (
      statueId &&
      stage === 'ARRANGE_NATIVITY' &&
      nativityState.crechePlacedOnTable &&
      nativityState.hayBundlesFilled >= 3
    ) {
      const { x, y } = toNativityCoords(coords.x, coords.y, statueId);
      onPlaceOrMoveStatue(statueId, x, y);
    }
  };

  const handleStartDragPlacedStatue = (id: string, e: React.PointerEvent<SVGGElement>) => {
    if (isRepositioning) return;
    if (stage !== 'ARRANGE_NATIVITY' && stage !== 'ROOM_COMPLETE') return;
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    justDraggedRef.current = false;
    setDraggingStatueId(id);
  };

  const handleStartAnchorDrag = (anchor: 'tree' | 'nativity', e: React.PointerEvent<SVGGElement>) => {
    if (!isRepositioning) return;
    e.stopPropagation();
    const coords = clientToSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setDraggingAnchor(anchor);
    dragStartRef.current = {
      svgX: coords.x,
      svgY: coords.y,
      origX: anchor === 'tree' ? treePlacement.x : nativityPlacement.x,
      origY: anchor === 'tree' ? treePlacement.y : nativityPlacement.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (wrappingLightsRef.current && stage === 'STRING_LIGHTS') {
      const coords = clientToSvgCoords(e.clientX, e.clientY);
      if (coords) {
        const local = toTreeCoords(coords.x, coords.y);
        if (isInsideTreeZone(local.x, local.y)) {
          const zone = getLightZoneFromLocalY(local.y);
          if (zone !== null && !treeState.lightSegmentsStrung[zone]) {
            onStringLightSegment(zone);
          }
        }
      }
      return;
    }

    if (tinselDragStartRef.current) {
      const coords = clientToSvgCoords(e.clientX, e.clientY);
      if (coords) {
        const local = toTreeCoords(coords.x, coords.y);
        const start = tinselDragStartRef.current;
        const curY = Math.max(178, Math.min(538, Math.round(local.y)));
        const draggedLeftToRight = local.x >= start.x;
        setTinselDragPreview({
          startY: draggedLeftToRight ? start.y : curY,
          endY: draggedLeftToRight ? curY : start.y,
          defId: start.defId,
        });
      }
      return;
    }

    if (draggingAnchor && dragStartRef.current) {
      const coords = clientToSvgCoords(e.clientX, e.clientY);
      if (!coords) return;
      const dx = coords.x - dragStartRef.current.svgX;
      const dy = coords.y - dragStartRef.current.svgY;
      if (draggingAnchor === 'tree') {
        onChangeTreePlacement({
          ...treePlacement,
          x: Math.round(dragStartRef.current.origX + dx),
          y: Math.round(dragStartRef.current.origY + dy),
        });
      } else {
        onChangeNativityPlacement({
          ...nativityPlacement,
          x: Math.round(dragStartRef.current.origX + dx),
          y: Math.round(dragStartRef.current.origY + dy),
        });
      }
      return;
    }

    if (!draggingStatueId) return;
    justDraggedRef.current = true;
    const coords = clientToSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    const { x, y } = toNativityCoords(coords.x, coords.y, draggingStatueId);
    onPlaceOrMoveStatue(draggingStatueId, x, y);
  };

  const handlePointerUp = (e?: React.PointerEvent<SVGSVGElement>) => {
    wrappingLightsRef.current = false;

    if (tinselDragStartRef.current) {
      const start = tinselDragStartRef.current;
      tinselDragStartRef.current = null;
      setTinselDragPreview(null);

      let wrapStartY = Math.max(178, start.y - 16);
      let wrapEndY = Math.min(538, start.y + 16);

      if (e) {
        const coords = clientToSvgCoords(e.clientX, e.clientY);
        if (coords) {
          const local = toTreeCoords(coords.x, coords.y);
          const dist = Math.hypot(local.x - start.x, local.y - start.y);
          if (dist > 16) {
            const curY = Math.max(178, Math.min(538, Math.round(local.y)));
            const draggedLeftToRight = local.x >= start.x;
            wrapStartY = draggedLeftToRight ? start.y : curY;
            wrapEndY = draggedLeftToRight ? curY : start.y;
          }
        }
      }

      onPlaceOrnamentAt(start.defId, TREE_CENTER_X, Math.round((wrapStartY + wrapEndY) / 2), {
        wrapStartY,
        wrapEndY,
      });
    }

    if (draggingAnchor) {
      setDraggingAnchor(null);
      dragStartRef.current = null;
    }
    if (draggingStatueId) {
      setDraggingStatueId(null);
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 40);
    }
  };

  const natX = isTableZoomed ? ZOOM_NATIVITY_X : nativityPlacement.x;
  const natY = isTableZoomed ? ZOOM_NATIVITY_Y : nativityPlacement.y;
  const natScale = isTableZoomed ? ZOOM_NATIVITY_SCALE : nativityPlacement.scale;

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl border border-amber-900/30 bg-[#120E0B] shadow-2xl">
      <svg
        ref={svgRef}
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full max-h-[68vh] select-none"
        onPointerDown={handleSvgPointerDown}
        onClick={handleSvgClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => handlePointerUp()}
      >
        <defs>
          <radialGradient id="hearthFlickerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#EA580C" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>
          <clipPath id="twilightWindowClip">
            <rect x="228" y="88" width="228" height="342" />
          </clipPath>
        </defs>

        {/* Photorealistic Living Room or Walnut Table Close-Up Photo */}
        <image
          href={activeRoomImage}
          x="0"
          y="0"
          width="1280"
          height="720"
          preserveAspectRatio="xMidYMid slice"
        />

        {/* Live Twilight Snowfall & Crackling Hearth Light (for default living room) */}
        {!isTableZoomed && !customRoomUrl && (
          <g pointerEvents="none">
            <g clipPath="url(#twilightWindowClip)">
              {[
                { cx: 248, delay: '0s', dur: '7.2s', r: 1.4 },
                { cx: 284, delay: '1.8s', dur: '8.4s', r: 1.2 },
                { cx: 318, delay: '0.6s', dur: '6.8s', r: 1.6 },
                { cx: 368, delay: '3.1s', dur: '7.9s', r: 1.3 },
                { cx: 404, delay: '2.2s', dur: '8.8s', r: 1.5 },
                { cx: 438, delay: '4.4s', dur: '7.4s', r: 1.2 },
                { cx: 266, delay: '5.1s', dur: '8.1s', r: 1.4 },
                { cx: 392, delay: '0.9s', dur: '7.6s', r: 1.3 },
              ].map((f, i) => (
                <circle
                  key={i}
                  cx={f.cx}
                  cy="86"
                  r={f.r}
                  fill="#E2E8F0"
                  style={{ animation: `windowSnow ${f.dur} linear ${f.delay} infinite` }}
                />
              ))}
            </g>
            <ellipse
              cx="720"
              cy="452"
              rx="185"
              ry="135"
              fill="url(#hearthFlickerGlow)"
              className="animate-flicker"
              style={{ mixBlendMode: 'screen' }}
            />
          </g>
        )}

        {/* Subtle warm ambient hearth vignette */}
        <rect
          x="0"
          y="0"
          width="1280"
          height="720"
          fill="none"
          stroke="#0A0705"
          strokeOpacity="0.3"
          strokeWidth="12"
          pointerEvents="none"
        />

        {/* CHRISTMAS TREE LAYER (Hidden only during zoomed close-up table view) */}
        {!isTableZoomed && (
          <g transform={`translate(${treePlacement.x}, ${treePlacement.y}) scale(${treePlacement.scale})`}>
            <TreeLayer
              stage={stage}
              treeState={treeState}
              standFetched={storage.treeStandFetched}
              bottomFetched={storage.treeBottomFetched}
              middleFetched={storage.treeMiddleFetched}
              topFetched={storage.treeTopFetched}
              placedOrnaments={placedOrnaments}
              tinselDragPreview={tinselDragPreview}
              onPlaceStand={onPlaceStand}
              onPlaceSection={onPlaceSection}
              onFluffZone={onFluffZone}
              onStringLightSegment={onStringLightSegment}
              onRemoveOrnament={onRemoveOrnament}
            />

            {isRepositioning && (
              <g
                onPointerDown={(e) => handleStartAnchorDrag('tree', e)}
                className="cursor-move"
              >
                <rect
                  x="95"
                  y="140"
                  width="280"
                  height="480"
                  rx="12"
                  fill="#F59E0B"
                  fillOpacity="0.12"
                  stroke="#FBBF24"
                  strokeWidth="2.5"
                  strokeDasharray="8 6"
                />
                <rect x="140" y="362" width="190" height="32" rx="6" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.2" />
                <text x="235" y="382" textAnchor="middle" fill="#FEF3C7" fontSize="13" fontWeight="600">
                  Drag to Move Tree
                </text>
              </g>
            )}
          </g>
        )}

        {/* NATIVITY CRECHE & STATUES LAYER */}
        <g transform={`translate(${natX}, ${natY}) scale(${natScale})`}>
          <NativityLayer
            stage={stage}
            nativityState={nativityState}
            crecheFetched={storage.crecheFetched}
            selectedStatueId={activeStatueId}
            showGuideHints={showGuideHints}
            onPlaceCreche={onPlaceCreche}
            onAddHay={onAddHay}
            onStartDragPlacedStatue={handleStartDragPlacedStatue}
          />

          {isRepositioning && !isTableZoomed && (
            <g
              onPointerDown={(e) => handleStartAnchorDrag('nativity', e)}
              className="cursor-move"
            >
              <rect
                x="10"
                y="20"
                width="540"
                height="340"
                rx="14"
                fill="#F59E0B"
                fillOpacity="0.14"
                stroke="#FBBF24"
                strokeWidth="3.5"
                strokeDasharray="10 7"
              />
              <rect x="135" y="168" width="290" height="44" rx="8" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.5" />
              <text x="280" y="196" textAnchor="middle" fill="#FEF3C7" fontSize="20" fontWeight="600">
                Drag to Move Nativity
              </text>
            </g>
          )}
        </g>

        {/* Subtle hint when ornament or tinsel is selected */}
        {stage === 'TRIM_TREE' && activeOrnamentDefId && !isTableZoomed && !isRepositioning && (
          <g
            transform={`translate(${treePlacement.x + 235 * treePlacement.scale}, ${Math.max(40, treePlacement.y + 106 * treePlacement.scale)})`}
            pointerEvents="none"
          >
            <rect x="-132" y="-14" width="264" height="28" rx="6" fill="#14100D" fillOpacity="0.86" stroke="#F59E0B" strokeWidth="1.2" />
            <text x="0" y="4" textAnchor="middle" fill="#FEF3C7" fontSize="11.5" fontWeight="600">
              {activeOrnamentDefId.startsWith('tinsel_')
                ? 'Drag across or click tree to wrap tinsel'
                : 'Click or drop on tree to hang'}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
