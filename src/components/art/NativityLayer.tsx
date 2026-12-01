import React from 'react';
import { NATIVITY_STATUES_CATALOG } from '../../data/gameItems';
import { NativityState, StageId } from '../../types/game';
import { useKeyedImage } from '../../utils/keyWhiteBg';
import { NativityFigureGraphics } from './NativitySvg';

interface NativityLayerProps {
  stage: StageId;
  nativityState: NativityState;
  crecheFetched: boolean;
  selectedStatueId: string | null;
  showGuideHints: boolean;
  onPlaceCreche: () => void;
  onAddHay: () => void;
  onStartDragPlacedStatue: (id: string, e: React.PointerEvent<SVGGElement>) => void;
}

const REAL_CRECHE_SRC = '/src/assets/images/real_wooden_creche_1796105196076.jpg';
const REAL_HAY_SRC = '/src/assets/images/real_straw_hay_1796105915993.jpg';

export const NativityLayer: React.FC<NativityLayerProps> = ({
  stage,
  nativityState,
  crecheFetched,
  selectedStatueId,
  showGuideHints,
  onPlaceCreche,
  onAddHay,
  onStartDragPlacedStatue,
}) => {
  const { crechePlacedOnTable, hayBundlesFilled, placedStatues } = nativityState;
  const starPlaced = placedStatues.some((s) => s.id === 'star_of_bethlehem');
  const keyedCreche = useKeyedImage(REAL_CRECHE_SRC);
  const keyedHay = useKeyedImage(REAL_HAY_SRC, { keyInteriorWhite: true });

  return (
    <g>
      <defs>
        <radialGradient id="crecheTableShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#050302" stopOpacity="0.82" />
          <stop offset="68%" stopColor="#050302" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#050302" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bethlehemAura" cx="50%" cy="16%" r="60%">
          <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Warm Starlight Illumination */}
      {starPlaced && (
        <ellipse cx="280" cy="175" rx="250" ry="170" fill="url(#bethlehemAura)" pointerEvents="none" />
      )}

      {/* Grounding Tabletop Contact Shadow under Creche */}
      {crechePlacedOnTable && (
        <ellipse cx="280" cy="272" rx="158" ry="20" fill="url(#crecheTableShadow)" pointerEvents="none" />
      )}

      {/* Ghost Creche Placement Prompt */}
      {stage === 'PLACE_CRECHE_AND_HAY' && crecheFetched && !crechePlacedOnTable && (
        <g
          onClick={onPlaceCreche}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Place nativity creche on table"
        >
          <polygon
            points="156,268 156,146 280,96 404,146 404,268"
            fill="#F59E0B"
            fillOpacity="0.14"
            stroke="#FBBF24"
            strokeWidth="2"
            strokeDasharray="7 5"
          />
          <rect x="172" y="176" width="216" height="32" rx="6" fill="#14100D" fillOpacity="0.88" stroke="#F59E0B" strokeWidth="1" />
          <text x="280" y="196" textAnchor="middle" fill="#FEF3C7" fontSize="13.5" fontWeight="600">
            Click to Place Creche on Table
          </text>
        </g>
      )}

      {/* REAL PHOTOGRAPHIC WOODEN CRECHE STABLE */}
      {crechePlacedOnTable && (
        <g className="animate-pop" style={{ transformOrigin: '280px 250px' }}>
          {keyedCreche && (
            <image
              href={keyedCreche}
              x="120"
              y="72"
              width="320"
              height="240"
              preserveAspectRatio="xMidYMid meet"
              style={{ filter: 'brightness(0.88) contrast(1.06) sepia(0.1)' }}
            />
          )}

          {/* Warm Interior Glow when hay is ready */}
          {hayBundlesFilled >= 3 && (
            <ellipse cx="280" cy="222" rx="76" ry="38" fill="#F59E0B" fillOpacity="0.1" pointerEvents="none" />
          )}

          {/* REAL PHOTOGRAPHED GOLDEN WHEAT STRAW HAY LAYERS (0..3) */}
          {keyedHay && hayBundlesFilled >= 1 && (
            <image
              href={keyedHay}
              x="180"
              y="224"
              width="198"
              height="52"
              preserveAspectRatio="none"
              className="animate-pop"
              style={{
                transformOrigin: '280px 255px',
                filter: 'brightness(0.84) contrast(1.06) drop-shadow(0px 2px 3px rgba(0,0,0,0.65))',
              }}
            />
          )}

          {keyedHay && hayBundlesFilled >= 2 && (
            <g className="animate-pop" style={{ transformOrigin: '280px 255px' }}>
              <image
                href={keyedHay}
                x="166"
                y="230"
                width="124"
                height="42"
                preserveAspectRatio="none"
                style={{ filter: 'brightness(0.88) contrast(1.06)' }}
              />
              <image
                href={keyedHay}
                x="276"
                y="230"
                width="124"
                height="42"
                preserveAspectRatio="none"
                style={{ filter: 'brightness(0.86) contrast(1.06)' }}
              />
            </g>
          )}

          {keyedHay && hayBundlesFilled >= 3 && (
            <image
              href={keyedHay}
              x="212"
              y="232"
              width="138"
              height="44"
              preserveAspectRatio="none"
              className="animate-pop"
              style={{
                transformOrigin: '280px 256px',
                filter: 'brightness(0.94) contrast(1.08) drop-shadow(0px 2px 3px rgba(0,0,0,0.5))',
              }}
            />
          )}

          {/* Clickable Fill Hay Prompt while < 3 */}
          {stage === 'PLACE_CRECHE_AND_HAY' && hayBundlesFilled < 3 && (
            <g
              onClick={onAddHay}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label="Fill creche with golden hay"
            >
              <rect
                x="212"
                y="206"
                width="136"
                height="34"
                rx="7"
                fill="#14100D"
                fillOpacity="0.9"
                stroke="#F59E0B"
                strokeWidth="1.6"
              />
              <text x="280" y="228" textAnchor="middle" fill="#FEF3C7" fontSize="13" fontWeight="600">
                Fill Hay ({hayBundlesFilled}/3)
              </text>
            </g>
          )}
        </g>
      )}

      {/* Subtle Placement Guide Dots (strictly on the tabletop) */}
      {stage === 'ARRANGE_NATIVITY' &&
        showGuideHints &&
        NATIVITY_STATUES_CATALOG.filter((def) => !placedStatues.some((p) => p.id === def.id)).map((def) => {
          const isHighlighted = selectedStatueId === def.id;
          return (
            <g
              key={`hint-${def.id}`}
              transform={`translate(${def.idealX}, ${def.idealY})`}
              opacity={isHighlighted ? 0.9 : 0.3}
              pointerEvents="none"
            >
              <circle
                cx="0"
                cy="0"
                r={isHighlighted ? 14 : 8}
                fill={isHighlighted ? '#FBBF24' : '#FEF3C7'}
                fillOpacity={isHighlighted ? 0.25 : 0.12}
                stroke={isHighlighted ? '#FBBF24' : '#FDE68A'}
                strokeWidth={isHighlighted ? 1.6 : 1}
                strokeDasharray="3 3"
              />
            </g>
          );
        })}

      {/* PLACED PORCELAIN FIBERGLASS NATIVITY STATUES (all strictly on the table surface) */}
      <g>
        {[...placedStatues]
          .sort((a, b) => a.y - b.y)
          .map((placed) => {
            const def = NATIVITY_STATUES_CATALOG.find((d) => d.id === placed.id);
            if (!def) return null;
            return (
              <g
                key={placed.id}
                transform={`translate(${placed.x}, ${placed.y})`}
                className={
                  stage === 'ARRANGE_NATIVITY' || stage === 'ROOM_COMPLETE'
                    ? 'cursor-grab active:cursor-grabbing'
                    : undefined
                }
                onPointerDown={(e) => onStartDragPlacedStatue(placed.id, e)}
              >
                <g className="animate-pop" style={{ transformOrigin: '0px 0px' }}>
                  <NativityFigureGraphics
                    kind={def.kind}
                    variant={def.variant}
                    scale={def.scale * 1.05}
                    flipX={def.flipX}
                  />
                </g>
                <title>{def.name} (drag to adjust)</title>
              </g>
            );
          })}
      </g>
    </g>
  );
};
