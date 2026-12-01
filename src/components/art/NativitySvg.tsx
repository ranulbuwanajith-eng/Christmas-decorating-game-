import React, { useId } from 'react';
import { NativityFigureKind } from '../../types/game';
import { useKeyedImage, useKeyedSpriteRegion } from '../../utils/keyWhiteBg';
import { PHOTO_STAR_SRC } from './OrnamentSvg';

const HOLY_FAMILY_SHEET = '/src/assets/images/nativity_holy_family_porcelain_1796106392108.jpg';
const MAGI_SHEET = '/src/assets/images/nativity_magi_porcelain_1796106393742.jpg';
const SHEPHERDS_ANGEL_SHEET = '/src/assets/images/nativity_shepherds_angel_porcelain_1796106394351.jpg';
const STABLE_ANIMALS_SHEET = '/src/assets/images/nativity_stable_animals_porcelain_1796106394836.jpg';
const CAMELS_SHEET = '/src/assets/images/nativity_camels_porcelain_1796106395153.jpg';
const SHEEP_LAMBS_SHEET = '/src/assets/images/nativity_sheep_lambs_porcelain_1796106396145.jpg';

interface StatueSpriteSpec {
  src: string;
  totalCount: number;
  index: number;
  targetHeight: number;
  shadowRx: number;
  filter: string;
}

function getStatueSpriteSpec(kind: NativityFigureKind, variant = 0): StatueSpriteSpec {
  const baseShadow = 'drop-shadow(1px 3px 3px rgba(5,3,2,0.58))';
  const warmGlaze = `brightness(0.92) contrast(1.05) sepia(0.06) ${baseShadow}`;

  switch (kind) {
    case 'baby_jesus':
      return {
        src: HOLY_FAMILY_SHEET,
        totalCount: 3,
        index: 0,
        targetHeight: 23,
        shadowRx: 15,
        filter: `brightness(0.95) contrast(1.04) sepia(0.05) ${baseShadow}`,
      };
    case 'mary':
      return {
        src: HOLY_FAMILY_SHEET,
        totalCount: 3,
        index: 1,
        targetHeight: 40,
        shadowRx: 12,
        filter: warmGlaze,
      };
    case 'joseph':
      return {
        src: HOLY_FAMILY_SHEET,
        totalCount: 3,
        index: 2,
        targetHeight: 56,
        shadowRx: 11,
        filter: warmGlaze,
      };
    case 'magi':
      return {
        src: MAGI_SHEET,
        totalCount: 3,
        index: variant % 3,
        targetHeight: 55,
        shadowRx: 12,
        filter: warmGlaze,
      };
    case 'shepherd':
      return {
        src: SHEPHERDS_ANGEL_SHEET,
        totalCount: 3,
        index: variant % 2,
        targetHeight: 52,
        shadowRx: 11,
        filter: warmGlaze,
      };
    case 'angel':
      return {
        src: SHEPHERDS_ANGEL_SHEET,
        totalCount: 3,
        index: 2,
        targetHeight: 53,
        shadowRx: 12,
        filter: `brightness(0.94) contrast(1.04) sepia(0.05) ${baseShadow}`,
      };
    case 'ox':
      return {
        src: STABLE_ANIMALS_SHEET,
        totalCount: 2,
        index: 0,
        targetHeight: 36,
        shadowRx: 17,
        filter: warmGlaze,
      };
    case 'donkey':
      return {
        src: STABLE_ANIMALS_SHEET,
        totalCount: 2,
        index: 1,
        targetHeight: 36,
        shadowRx: 15,
        filter: warmGlaze,
      };
    case 'camel':
      if (variant === 1) {
        return {
          src: CAMELS_SHEET,
          totalCount: 2,
          index: 1,
          targetHeight: 34,
          shadowRx: 18,
          filter: warmGlaze,
        };
      }
      return {
        src: CAMELS_SHEET,
        totalCount: 2,
        index: 0,
        targetHeight: 54,
        shadowRx: 17,
        filter:
          variant === 2
            ? `hue-rotate(-14deg) saturate(0.92) brightness(0.88) contrast(1.06) ${baseShadow}`
            : warmGlaze,
      };
    case 'sheep':
      return {
        src: SHEEP_LAMBS_SHEET,
        totalCount: 3,
        index: variant === 0 ? 0 : 1,
        targetHeight: 26,
        shadowRx: 12,
        filter:
          variant === 2
            ? `brightness(0.86) contrast(1.06) sepia(0.1) ${baseShadow}`
            : warmGlaze,
      };
    case 'lamb':
    default:
      return {
        src: SHEEP_LAMBS_SHEET,
        totalCount: 3,
        index: 2,
        targetHeight: 16,
        shadowRx: 9,
        filter:
          variant === 1
            ? `brightness(0.88) sepia(0.12) contrast(1.04) ${baseShadow}`
            : `brightness(0.94) contrast(1.04) sepia(0.06) ${baseShadow}`,
      };
  }
}

const StarOfBethlehemGraphic: React.FC<{ transform?: string }> = ({ transform }) => {
  const brassStarImg = useKeyedImage(PHOTO_STAR_SRC, { keyInteriorWhite: true });
  return (
    <g transform={transform}>
      <circle cx="0" cy="-14" r="24" fill="#FDE68A" fillOpacity="0.22" pointerEvents="none" />
      {brassStarImg && (
        <image
          href={brassStarImg}
          x="-19"
          y="-33"
          width="38"
          height="38"
          preserveAspectRatio="xMidYMid meet"
          style={{
            filter:
              'brightness(1.04) contrast(1.08) drop-shadow(0px 0px 8px rgba(253,230,138,0.55))',
          }}
        />
      )}
    </g>
  );
};

interface PorcelainStatueProps {
  kind: NativityFigureKind;
  variant: number;
  transform?: string;
  hideShadow?: boolean;
}

const PorcelainStatueGraphic: React.FC<PorcelainStatueProps> = ({
  kind,
  variant,
  transform,
  hideShadow = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const spec = getStatueSpriteSpec(kind, variant);
  const region = useKeyedSpriteRegion(spec.src, spec.totalCount, spec.index);

  const height = spec.targetHeight;
  const aspect = region ? region.width / Math.max(1, region.height) : 0.65;
  const width = height * aspect;
  const bottomY = 10;

  return (
    <g transform={transform}>
      <defs>
        <radialGradient id={`porcelainShadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#050302" stopOpacity="0.72" />
          <stop offset="68%" stopColor="#050302" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#050302" stopOpacity="0" />
        </radialGradient>
      </defs>

      {!hideShadow && (
        <ellipse
          cx="0"
          cy={bottomY - 0.5}
          rx={Math.max(spec.shadowRx, width * 0.44)}
          ry="3.6"
          fill={`url(#porcelainShadow-${uid})`}
          pointerEvents="none"
        />
      )}

      {region && (
        <image
          href={region.dataUrl}
          x={-width / 2}
          y={bottomY - height}
          width={width}
          height={height}
          preserveAspectRatio="xMidYMid meet"
          style={{ filter: spec.filter }}
        />
      )}
    </g>
  );
};

interface NativityGraphicsProps {
  kind: NativityFigureKind;
  variant?: number;
  flipX?: boolean;
  scale?: number;
  hideShadow?: boolean;
}

/**
 * Photorealistic glazed porcelain-fiberglass nativity sculptures anchored on y = +10.
 */
export const NativityFigureGraphics: React.FC<NativityGraphicsProps> = ({
  kind,
  variant = 0,
  flipX = false,
  scale = 1,
  hideShadow = false,
}) => {
  const parts: string[] = [];
  if (scale !== 1) parts.push(`scale(${scale})`);
  if (flipX) parts.push('scale(-1, 1)');
  const transform = parts.length > 0 ? parts.join(' ') : undefined;

  if (kind === 'star_of_bethlehem') {
    return <StarOfBethlehemGraphic transform={transform} />;
  }

  return (
    <PorcelainStatueGraphic
      kind={kind}
      variant={variant}
      transform={transform}
      hideShadow={hideShadow}
    />
  );
};

interface NativityFigureProps {
  kind: NativityFigureKind;
  variant?: number;
  size?: number;
  flipX?: boolean;
}

export const NativityFigureSvg: React.FC<NativityFigureProps> = ({
  kind,
  variant = 0,
  size = 56,
  flipX = false,
}) => {
  if (kind === 'star_of_bethlehem') {
    return (
      <svg width={size} height={size} viewBox="-22 -36 44 44" aria-hidden="true">
        <NativityFigureGraphics kind={kind} variant={variant} flipX={flipX} hideShadow />
      </svg>
    );
  }

  const spec = getStatueSpriteSpec(kind, variant);
  const pad = Math.max(8, spec.targetHeight * 0.16);
  const boxSize = Math.max(spec.targetHeight + pad * 2, spec.shadowRx * 2.4);
  const centerY = 10 - spec.targetHeight / 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`${-boxSize / 2} ${centerY - boxSize / 2} ${boxSize} ${boxSize}`}
      aria-hidden="true"
    >
      <NativityFigureGraphics kind={kind} variant={variant} flipX={flipX} hideShadow />
    </svg>
  );
};
