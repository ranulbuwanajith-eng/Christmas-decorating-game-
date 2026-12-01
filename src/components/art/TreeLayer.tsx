import React from 'react';
import { PlacedOrnament, StageId, TreeAssemblyState } from '../../types/game';
import { useKeyedImage } from '../../utils/keyWhiteBg';
import { OrnamentGraphics, PHOTO_TINSEL_SRC } from './OrnamentSvg';

export interface TinselDragPreview {
  startY: number;
  endY: number;
  defId: string;
}

interface TreeLayerProps {
  stage: StageId;
  treeState: TreeAssemblyState;
  standFetched: boolean;
  bottomFetched: boolean;
  middleFetched: boolean;
  topFetched: boolean;
  placedOrnaments: PlacedOrnament[];
  tinselDragPreview?: TinselDragPreview | null;
  onPlaceStand: () => void;
  onPlaceSection: (section: 'bottom' | 'middle' | 'top') => void;
  onFluffZone: (zoneIndex: number) => void;
  onStringLightSegment: (segmentIndex: number) => void;
  onRemoveOrnament: (instanceId: string) => void;
}

const REAL_TREE_SRC = '/src/assets/images/real_fraser_fir_tree_1796105196258.jpg';
const REAL_SKIRT_SRC = '/src/assets/images/real_tree_skirt_1796105917403.jpg';

export const TREE_CENTER_X = 238;

/** Outer branch half-width of the real Fraser fir photograph at tree-local Y */
export function getTreeHalfWidth(y: number): number {
  const clampedY = Math.max(158, Math.min(548, y));
  const progress = (clampedY - 154) / (548 - 154);
  return 14 + Math.pow(progress, 0.92) * 116;
}

interface LightBulbPoint {
  x: number;
  y: number;
  deep: boolean;
  edge: boolean;
}

interface WrappedLightZone {
  guidePath: string;
  wirePaths: string[];
  bulbs: LightBulbPoint[];
  handleX: number;
  handleY: number;
}

function buildWrappedLightZones(): WrappedLightZone[] {
  const bands = [
    { yStart: 186, yEnd: 244, sweeps: 2, bulbsPerSweep: 6 },
    { yStart: 246, yEnd: 314, sweeps: 2, bulbsPerSweep: 8 },
    { yStart: 316, yEnd: 390, sweeps: 2, bulbsPerSweep: 10 },
    { yStart: 392, yEnd: 466, sweeps: 2, bulbsPerSweep: 12 },
    { yStart: 468, yEnd: 538, sweeps: 2, bulbsPerSweep: 14 },
  ];

  return bands.map((band, bandIdx) => {
    const wirePaths: string[] = [];
    const bulbs: LightBulbPoint[] = [];
    const stepY = (band.yEnd - band.yStart) / band.sweeps;

    for (let s = 0; s < band.sweeps; s++) {
      const yA = band.yStart + s * stepY;
      const yB = yA + stepY * 0.92;
      const goingRight = (bandIdx + s) % 2 === 0;

      const xLeft = TREE_CENTER_X - getTreeHalfWidth(goingRight ? yA : yB) + 3;
      const xRight = TREE_CENTER_X + getTreeHalfWidth(goingRight ? yB : yA) - 3;

      const p0x = goingRight ? xLeft : xRight;
      const p0y = yA;
      const p2x = goingRight ? xRight : xLeft;
      const p2y = yB;
      const sag = 11 + bandIdx * 3.5;
      const ctrlX = TREE_CENTER_X;
      const ctrlY = (p0y + p2y) / 2 + sag;

      // Subtle wrap-around return wire tucking behind the outer branch silhouette
      const wrapTipX = goingRight ? p2x + 4 : p2x - 4;
      const wrapBackX = goingRight ? p2x - 10 : p2x + 10;
      const wireD = `M ${p0x.toFixed(1)} ${p0y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)} Q ${wrapTipX.toFixed(1)} ${(p2y + 4).toFixed(1)} ${wrapBackX.toFixed(1)} ${(p2y + 8).toFixed(1)}`;
      wirePaths.push(wireD);

      for (let b = 0; b < band.bulbsPerSweep; b++) {
        const t = (b + 0.35) / band.bulbsPerSweep;
        const inv = 1 - t;
        const bx = inv * inv * p0x + 2 * inv * t * ctrlX + t * t * p2x;
        const by = inv * inv * p0y + 2 * inv * t * ctrlY + t * t * p2y;

        // Deterministic organic pine-needle depth & tuck variation
        const seed = (bandIdx * 31 + s * 17 + b * 13) % 11;
        const jitterY = ((seed % 5) - 2) * 1.9;
        const jitterX = (((seed * 3) % 5) - 2) * 1.4;
        const deep = seed % 3 === 0;
        const edge = t < 0.09 || t > 0.91;

        bulbs.push({
          x: Number((bx + jitterX).toFixed(1)),
          y: Number((by + jitterY).toFixed(1)),
          deep,
          edge,
        });
      }
    }

    const midY = (band.yStart + band.yEnd) / 2;
    const midHalf = getTreeHalfWidth(midY);
    const guidePath = `M ${(TREE_CENTER_X - midHalf + 4).toFixed(1)} ${(midY - 12).toFixed(1)} Q ${TREE_CENTER_X} ${(midY + 18).toFixed(1)} ${(TREE_CENTER_X + midHalf - 4).toFixed(1)} ${(midY + 12).toFixed(1)}`;

    return {
      guidePath,
      wirePaths,
      bulbs,
      handleX: TREE_CENTER_X,
      handleY: Math.round(midY + 4),
    };
  });
}

const WRAPPED_LIGHT_ZONES = buildWrappedLightZones();

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export const TreeLayer: React.FC<TreeLayerProps> = ({
  stage,
  treeState,
  standFetched,
  bottomFetched,
  middleFetched,
  topFetched,
  placedOrnaments,
  tinselDragPreview,
  onPlaceStand,
  onPlaceSection,
  onFluffZone,
  onStringLightSegment,
  onRemoveOrnament,
}) => {
  const {
    standPlaced,
    bottomPlaced,
    middlePlaced,
    topPlaced,
    fluffedZones,
    lightSegmentsStrung,
    lightsMode,
  } = treeState;

  const keyedTree = useKeyedImage(REAL_TREE_SRC);
  const keyedSkirt = useKeyedImage(REAL_SKIRT_SRC);
  const keyedTinsel = useKeyedImage(PHOTO_TINSEL_SRC, { keyInteriorWhite: true });

  const allSectionsPlaced = standPlaced && bottomPlaced && middlePlaced && topPlaced;
  const allFluffed = fluffedZones.every(Boolean);
  const lightsLitCount = lightSegmentsStrung.filter(Boolean).length;

  const treeLightFilter =
    lightsLitCount === 0
      ? 'brightness(0.76) contrast(1.06) saturate(0.92)'
      : `brightness(${0.78 + lightsLitCount * 0.036}) contrast(1.05) saturate(0.98)`;

  const renderTinselWrap = (
    yStartRaw: number,
    yEndRaw: number,
    defId: string,
    keyPrefix: string,
    isPreview = false
  ) => {
    const y1 = Math.max(178, Math.min(538, yStartRaw));
    const y2 = Math.max(178, Math.min(538, yEndRaw));
    const x1 = TREE_CENTER_X - getTreeHalfWidth(y1) + 2;
    const x2 = TREE_CENTER_X + getTreeHalfWidth(y2) - 2;
    const sag = 16 + ((y1 + y2) / 2 - 170) * 0.045;
    const cx = TREE_CENTER_X;
    const cy = (y1 + y2) / 2 + sag;

    if (isPreview || !keyedTinsel) {
      return (
        <path
          d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
          fill="none"
          stroke={defId === 'tinsel_silver' ? '#E2E8F0' : defId === 'tinsel_cranberry' ? '#F87171' : '#FBBF24'}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="8 6"
          strokeOpacity="0.65"
          pointerEvents="none"
        />
      );
    }

    const spanWidth = Math.max(40, x2 - x1);
    const segCount = Math.max(5, Math.min(11, Math.round(spanWidth / 28)));
    const segWidth = (spanWidth / segCount) * 1.48;
    const segHeight = Math.max(16, Math.min(25, 16 + ((y1 + y2) / 2 - 170) * 0.02));

    const baseFilter =
      defId === 'tinsel_silver'
        ? 'saturate(0.08) brightness(1.26) contrast(1.08)'
        : defId === 'tinsel_cranberry'
          ? 'hue-rotate(-34deg) saturate(2.0) brightness(0.82) contrast(1.08)'
          : 'brightness(0.92) contrast(1.08)';

    const segments: React.ReactNode[] = [];
    for (let i = 0; i < segCount; i++) {
      const t = (i + 0.5) / segCount;
      const inv = 1 - t;
      const px = inv * inv * x1 + 2 * inv * t * cx + t * t * x2;
      const py = inv * inv * y1 + 2 * inv * t * cy + t * t * y2;

      const dx = 2 * inv * (cx - x1) + 2 * t * (x2 - cx);
      const dy = 2 * inv * (cy - y1) + 2 * t * (y2 - cy);
      const deg = (Math.atan2(dy, dx) * 180) / Math.PI;

      const isEdgeWrap = i === 0 || i === segCount - 1;
      const edgeDarken = isEdgeWrap ? ' brightness(0.74)' : '';
      const shadow = ' drop-shadow(0px 3px 3px rgba(2,8,4,0.68))';

      segments.push(
        <g key={`${keyPrefix}-${i}`} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${deg.toFixed(1)})`}>
          <image
            href={keyedTinsel}
            x={-segWidth / 2}
            y={-segHeight / 2}
            width={segWidth}
            height={segHeight}
            preserveAspectRatio="none"
            opacity={isEdgeWrap ? 0.85 : 0.98}
            style={{ filter: `${baseFilter}${edgeDarken}${shadow}` }}
          />
        </g>
      );
    }

    return <g>{segments}</g>;
  };

  return (
    <g>
      <defs>
        <radialGradient id="treeFloorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#050302" stopOpacity="0.8" />
          <stop offset="65%" stopColor="#050302" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#050302" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="treeWarmGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        {/* Seamless Clip Regions for Stand, Bottom (L/R), Middle (L/R), Top (L/R) */}
        <clipPath id="clip-stand">
          <rect x="60" y="534" width="356" height="90" />
        </clipPath>
        <clipPath id="clip-bottom-left">
          <rect x="58" y="408" width="180" height="134" />
        </clipPath>
        <clipPath id="clip-bottom-right">
          <rect x="238" y="408" width="180" height="134" />
        </clipPath>
        <clipPath id="clip-middle-left">
          <rect x="58" y="286" width="180" height="130" />
        </clipPath>
        <clipPath id="clip-middle-right">
          <rect x="238" y="286" width="180" height="130" />
        </clipPath>
        <clipPath id="clip-top-left">
          <rect x="58" y="132" width="180" height="164" />
        </clipPath>
        <clipPath id="clip-top-right">
          <rect x="238" y="132" width="180" height="164" />
        </clipPath>
      </defs>

      {/* Ambient warm light spill onto floor and wall */}
      {lightsLitCount > 0 && (
        <ellipse
          cx="238"
          cy="390"
          rx={155 + lightsLitCount * 16}
          ry={230 + lightsLitCount * 12}
          fill="url(#treeWarmGlow)"
          opacity={0.14 + lightsLitCount * 0.08}
          pointerEvents="none"
        />
      )}

      {/* Placement Ghost for Stand */}
      {stage === 'ASSEMBLE_FLUFF_TREE' && standFetched && !standPlaced && (
        <g
          onClick={onPlaceStand}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Place tree stand in living room corner"
        >
          <ellipse
            cx="238"
            cy="606"
            rx="84"
            ry="22"
            fill="#F59E0B"
            fillOpacity="0.16"
            stroke="#FBBF24"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
          <rect x="150" y="590" width="176" height="28" rx="6" fill="#14100D" fillOpacity="0.88" stroke="#F59E0B" strokeWidth="1" />
          <text x="238" y="608" textAnchor="middle" fill="#FEF3C7" fontSize="12.5" fontWeight="600">
            Click to Place Tree Stand
          </text>
        </g>
      )}

      {/* Cast Floor Shadow, Real Woven Linen Tree Skirt & Real Cast-Iron Stand Slice */}
      {standPlaced && (
        <g className="animate-pop" style={{ transformOrigin: '238px 604px' }}>
          <ellipse cx="238" cy="612" rx="146" ry="30" fill="url(#treeFloorShadow)" />
          {keyedSkirt && (
            <image
              href={keyedSkirt}
              x="128"
              y="562"
              width="220"
              height="94"
              preserveAspectRatio="none"
              style={{
                filter:
                  lightsLitCount > 0
                    ? 'brightness(0.84) contrast(1.04) sepia(0.12) drop-shadow(0px 4px 6px rgba(0,0,0,0.65))'
                    : 'brightness(0.72) contrast(1.04) drop-shadow(0px 4px 6px rgba(0,0,0,0.65))',
              }}
            />
          )}
          {keyedTree && (
            <g clipPath="url(#clip-stand)">
              <image
                href={keyedTree}
                x="58"
                y="132"
                width="360"
                height="480"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: treeLightFilter }}
              />
            </g>
          )}
        </g>
      )}

      {/* Placement Ghost for Bottom Section */}
      {stage === 'ASSEMBLE_FLUFF_TREE' && standPlaced && bottomFetched && !bottomPlaced && (
        <g
          onClick={() => onPlaceSection('bottom')}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Attach bottom tree section"
        >
          <polygon
            points="238,402 122,554 354,554"
            fill="#14532D"
            fillOpacity="0.2"
            stroke="#4ADE80"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
          <rect x="150" y="478" width="176" height="28" rx="6" fill="#14100D" fillOpacity="0.88" stroke="#4ADE80" strokeWidth="1" />
          <text x="238" y="496" textAnchor="middle" fill="#DCFCE7" fontSize="12.5" fontWeight="600">
            Attach Bottom Section
          </text>
        </g>
      )}

      {/* BOTTOM TREE SECTION */}
      {bottomPlaced && keyedTree && (
        <g className="animate-pop" style={{ transformOrigin: '238px 530px' }}>
          <g
            transform={
              fluffedZones[0]
                ? undefined
                : 'translate(238, 0) scale(0.52, 1) translate(-238, 0)'
            }
          >
            <g clipPath="url(#clip-bottom-left)">
              <image
                href={keyedTree}
                x="58"
                y="132"
                width="360"
                height="480"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: treeLightFilter }}
              />
            </g>
          </g>
          <g
            transform={
              fluffedZones[1]
                ? undefined
                : 'translate(238, 0) scale(0.52, 1) translate(-238, 0)'
            }
          >
            <g clipPath="url(#clip-bottom-right)">
              <image
                href={keyedTree}
                x="58"
                y="132"
                width="360"
                height="480"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: treeLightFilter }}
              />
            </g>
          </g>

          {allSectionsPlaced && !fluffedZones[0] && (
            <g onClick={() => onFluffZone(0)} className="cursor-pointer" role="button" aria-label="Fluff bottom-left branches">
              <circle cx="196" cy="480" r="17" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.8" />
              <text x="196" y="484" textAnchor="middle" fill="#FEF3C7" fontSize="10.5" fontWeight="600">Fluff</text>
            </g>
          )}
          {allSectionsPlaced && !fluffedZones[1] && (
            <g onClick={() => onFluffZone(1)} className="cursor-pointer" role="button" aria-label="Fluff bottom-right branches">
              <circle cx="280" cy="480" r="17" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.8" />
              <text x="280" y="484" textAnchor="middle" fill="#FEF3C7" fontSize="10.5" fontWeight="600">Fluff</text>
            </g>
          )}
        </g>
      )}

      {/* Placement Ghost for Middle Section */}
      {stage === 'ASSEMBLE_FLUFF_TREE' && bottomPlaced && middleFetched && !middlePlaced && (
        <g
          onClick={() => onPlaceSection('middle')}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Attach middle tree section"
        >
          <polygon
            points="238,280 150,414 326,414"
            fill="#14532D"
            fillOpacity="0.2"
            stroke="#4ADE80"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
          <rect x="152" y="346" width="172" height="28" rx="6" fill="#14100D" fillOpacity="0.88" stroke="#4ADE80" strokeWidth="1" />
          <text x="238" y="364" textAnchor="middle" fill="#DCFCE7" fontSize="12.5" fontWeight="600">
            Attach Middle Section
          </text>
        </g>
      )}

      {/* MIDDLE TREE SECTION */}
      {middlePlaced && keyedTree && (
        <g className="animate-pop" style={{ transformOrigin: '238px 405px' }}>
          <g
            transform={
              fluffedZones[2]
                ? undefined
                : 'translate(238, 0) scale(0.52, 1) translate(-238, 0)'
            }
          >
            <g clipPath="url(#clip-middle-left)">
              <image
                href={keyedTree}
                x="58"
                y="132"
                width="360"
                height="480"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: treeLightFilter }}
              />
            </g>
          </g>
          <g
            transform={
              fluffedZones[3]
                ? undefined
                : 'translate(238, 0) scale(0.52, 1) translate(-238, 0)'
            }
          >
            <g clipPath="url(#clip-middle-right)">
              <image
                href={keyedTree}
                x="58"
                y="132"
                width="360"
                height="480"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: treeLightFilter }}
              />
            </g>
          </g>

          {allSectionsPlaced && !fluffedZones[2] && (
            <g onClick={() => onFluffZone(2)} className="cursor-pointer" role="button" aria-label="Fluff middle-left branches">
              <circle cx="204" cy="356" r="16" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.8" />
              <text x="204" y="360" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="600">Fluff</text>
            </g>
          )}
          {allSectionsPlaced && !fluffedZones[3] && (
            <g onClick={() => onFluffZone(3)} className="cursor-pointer" role="button" aria-label="Fluff middle-right branches">
              <circle cx="272" cy="356" r="16" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.8" />
              <text x="272" y="360" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="600">Fluff</text>
            </g>
          )}
        </g>
      )}

      {/* Placement Ghost for Top Section */}
      {stage === 'ASSEMBLE_FLUFF_TREE' && middlePlaced && topFetched && !topPlaced && (
        <g
          onClick={() => onPlaceSection('top')}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Attach top tree section"
        >
          <polygon
            points="238,148 180,292 296,292"
            fill="#14532D"
            fillOpacity="0.2"
            stroke="#4ADE80"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
          <rect x="166" y="226" width="144" height="28" rx="6" fill="#14100D" fillOpacity="0.88" stroke="#4ADE80" strokeWidth="1" />
          <text x="238" y="244" textAnchor="middle" fill="#DCFCE7" fontSize="12" fontWeight="600">
            Attach Top Section
          </text>
        </g>
      )}

      {/* TOP TREE SECTION */}
      {topPlaced && keyedTree && (
        <g className="animate-pop" style={{ transformOrigin: '238px 280px' }}>
          <g
            transform={
              fluffedZones[4]
                ? undefined
                : 'translate(238, 0) scale(0.55, 1) translate(-238, 0)'
            }
          >
            <g clipPath="url(#clip-top-left)">
              <image
                href={keyedTree}
                x="58"
                y="132"
                width="360"
                height="480"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: treeLightFilter }}
              />
            </g>
          </g>
          <g
            transform={
              fluffedZones[5]
                ? undefined
                : 'translate(238, 0) scale(0.55, 1) translate(-238, 0)'
            }
          >
            <g clipPath="url(#clip-top-right)">
              <image
                href={keyedTree}
                x="58"
                y="132"
                width="360"
                height="480"
                preserveAspectRatio="xMidYMid meet"
                style={{ filter: treeLightFilter }}
              />
            </g>
          </g>

          {allSectionsPlaced && !fluffedZones[4] && (
            <g onClick={() => onFluffZone(4)} className="cursor-pointer" role="button" aria-label="Fluff top-left branches">
              <circle cx="212" cy="240" r="15" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.8" />
              <text x="212" y="244" textAnchor="middle" fill="#FEF3C7" fontSize="9.5" fontWeight="600">Fluff</text>
            </g>
          )}
          {allSectionsPlaced && !fluffedZones[5] && (
            <g onClick={() => onFluffZone(5)} className="cursor-pointer" role="button" aria-label="Fluff top-right branches">
              <circle cx="264" cy="240" r="15" fill="#14100D" fillOpacity="0.9" stroke="#FBBF24" strokeWidth="1.8" />
              <text x="264" y="244" textAnchor="middle" fill="#FEF3C7" fontSize="9.5" fontWeight="600">Fluff</text>
            </g>
          )}
        </g>
      )}

      {/* WRAPPED 2700K STRING LIGHTS AROUND THE REAL FIR BOUGHS */}
      {allFluffed && (
        <g>
          {WRAPPED_LIGHT_ZONES.map((zone, idx) => {
            const isStrung = lightSegmentsStrung[idx];
            if (!isStrung && stage !== 'STRING_LIGHTS') return null;

            return (
              <g key={idx}>
                {isStrung ? (
                  <g>
                    {zone.wirePaths.map((wireD, wIdx) => (
                      <path
                        key={wIdx}
                        d={wireD}
                        fill="none"
                        stroke="#09160C"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        opacity="0.72"
                      />
                    ))}
                    {zone.bulbs.map((bulb, bIdx) => (
                      <g
                        key={bIdx}
                        className={lightsMode === 'twinkle' ? 'animate-twinkle' : undefined}
                        opacity={bulb.edge ? 0.56 : bulb.deep ? 0.78 : 0.98}
                        style={{
                          transformOrigin: `${bulb.x}px ${bulb.y}px`,
                          animationDelay: `${((idx * 5 + bIdx) % 9) * 0.24}s`,
                        }}
                      >
                        <circle
                          cx={bulb.x}
                          cy={bulb.y}
                          r={bulb.deep ? 9 : 11}
                          fill="#F59E0B"
                          fillOpacity={bulb.deep ? 0.16 : 0.22}
                          style={{ mixBlendMode: 'screen' }}
                        />
                        <circle
                          cx={bulb.x}
                          cy={bulb.y}
                          r={bulb.deep ? 3.8 : 4.6}
                          fill="#FDE68A"
                          fillOpacity={bulb.deep ? 0.42 : 0.56}
                        />
                        <circle cx={bulb.x} cy={bulb.y} r={bulb.deep ? 1.4 : 1.9} fill="#FFFBEB" />
                        <circle cx={bulb.x} cy={bulb.y} r={0.9} fill="#FFFFFF" />
                      </g>
                    ))}
                  </g>
                ) : (
                  <g
                    onClick={() => onStringLightSegment(idx)}
                    className="cursor-pointer"
                    role="button"
                    aria-label={`Wrap light strand ${idx + 1} around tree`}
                  >
                    <path
                      d={zone.guidePath}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="2.4"
                      strokeDasharray="6 5"
                      strokeOpacity="0.82"
                    />
                    <path d={zone.guidePath} fill="none" stroke="transparent" strokeWidth="32" />
                    <circle
                      cx={zone.handleX}
                      cy={zone.handleY}
                      r="14"
                      fill="#14100D"
                      fillOpacity="0.92"
                      stroke="#FBBF24"
                      strokeWidth="1.8"
                    />
                    <text
                      x={zone.handleX}
                      y={zone.handleY + 3.5}
                      textAnchor="middle"
                      fill="#FEF3C7"
                      fontSize="9"
                      fontWeight="700"
                    >
                      Wrap
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* WRAPPED METALLIC TINSEL GARLANDS (edge-to-edge curving around the tree silhouette) */}
      {placedOrnaments
        .filter((o) => o.category === 'tinsel')
        .map((tinsel) => {
          const yStart =
            tinsel.wrapStartY ??
            (tinsel.tier === 0 ? 228 : tinsel.tier === 1 ? 352 : tinsel.tier === 2 ? 472 : tinsel.y - 16);
          const yEnd =
            tinsel.wrapEndY ??
            (tinsel.tier === 0 ? 258 : tinsel.tier === 1 ? 388 : tinsel.tier === 2 ? 508 : tinsel.y + 16);

          return (
            <g
              key={tinsel.instanceId}
              className={stage === 'TRIM_TREE' ? 'cursor-pointer' : undefined}
              onClick={(e) => {
                if (stage === 'TRIM_TREE') {
                  e.stopPropagation();
                  onRemoveOrnament(tinsel.instanceId);
                }
              }}
            >
              {renderTinselWrap(yStart, yEnd, tinsel.defId, tinsel.instanceId, false)}
              {stage === 'TRIM_TREE' && <title>{tinsel.name} (click to unwrap)</title>}
            </g>
          );
        })}

      {/* Live drag preview when wrapping tinsel across the tree */}
      {tinselDragPreview &&
        renderTinselWrap(
          tinselDragPreview.startY,
          tinselDragPreview.endY,
          tinselDragPreview.defId,
          'tinsel-preview',
          true
        )}

      {/* HANGING BAUBLES, TUCKED FLORAL PICKS, HANGING STARS & TREE TOPPER */}
      {placedOrnaments
        .filter((o) => o.category !== 'tinsel')
        .map((ornament) => {
          const isTopper = ornament.variant === 'topper';
          const isPick = ornament.category === 'pick';
          const seed = hashSeed(ornament.instanceId);

          const scale = isTopper
            ? 1.08
            : isPick
              ? 0.84 + (seed % 3) * 0.04
              : ornament.category === 'star'
                ? 0.78
                : 0.72 + (seed % 4) * 0.04;

          const angle = isTopper
            ? 0
            : isPick
              ? ornament.x < TREE_CENTER_X
                ? -24 - (seed % 10)
                : 24 + (seed % 10)
              : ((seed % 9) - 4) * 1.1;

          const flipX = isPick && ornament.x < TREE_CENTER_X;

          return (
            <g
              key={ornament.instanceId}
              transform={`translate(${ornament.x}, ${ornament.y})`}
              className={stage === 'TRIM_TREE' ? 'cursor-pointer' : undefined}
              onClick={(e) => {
                if (stage === 'TRIM_TREE') {
                  e.stopPropagation();
                  onRemoveOrnament(ornament.instanceId);
                }
              }}
            >
              <g className="animate-pop" style={{ transformOrigin: '0px 0px' }}>
                <OrnamentGraphics
                  category={ornament.category}
                  color={ornament.color}
                  accentColor={ornament.accentColor}
                  variant={ornament.variant}
                  defId={ornament.defId}
                  scale={scale}
                  showHook={!isTopper && !isPick}
                  angle={angle}
                  flipX={flipX}
                />
              </g>
              {stage === 'TRIM_TREE' && <title>{ornament.name} (click to remove)</title>}
            </g>
          );
        })}
    </g>
  );
};
