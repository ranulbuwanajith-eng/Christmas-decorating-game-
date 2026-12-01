import React from 'react';
import { useKeyedImage } from '../../utils/keyWhiteBg';

export const PHOTO_BAUBLE_SRC = '/src/assets/images/real_glass_bauble_1796105915582.jpg';
export const PHOTO_STAR_SRC = '/src/assets/images/real_brass_star_1796105916618.jpg';
export const PHOTO_PICK_SRC = '/src/assets/images/real_holly_pinecone_pick_1796105915636.jpg';
export const PHOTO_TINSEL_SRC = '/src/assets/images/real_tinsel_garland_1796105916480.jpg';

interface OrnamentGraphicsProps {
  category: 'bauble' | 'tinsel' | 'star' | 'pick';
  color: string;
  accentColor?: string;
  variant: string;
  scale?: number;
  defId?: string;
  showHook?: boolean;
  angle?: number;
  flipX?: boolean;
}

function getOrnamentFilter(category: string, variant: string, color: string, defId?: string): string {
  const id = defId || '';
  if (category === 'bauble') {
    if (id === 'bauble_gold' || color === '#B45309') {
      return 'hue-rotate(36deg) saturate(1.12) brightness(1.14) drop-shadow(1px 3px 4px rgba(3,10,5,0.72))';
    }
    if (id === 'bauble_emerald' || color === '#065F46') {
      return 'hue-rotate(138deg) saturate(0.92) brightness(0.86) drop-shadow(1px 3px 4px rgba(3,10,5,0.72))';
    }
    if (id === 'bauble_midnight' || color === '#1E3A8A') {
      return 'hue-rotate(228deg) saturate(1.08) brightness(0.88) drop-shadow(1px 3px 4px rgba(3,10,5,0.72))';
    }
    if (id === 'bauble_ivory' || color === '#E8E0D2') {
      return 'saturate(0.14) brightness(1.38) sepia(0.16) drop-shadow(1px 3px 4px rgba(3,10,5,0.68))';
    }
    return 'brightness(0.9) contrast(1.05) drop-shadow(1px 3px 4px rgba(3,10,5,0.72))';
  }

  if (category === 'star') {
    if (id === 'star_pearl_hanging' || color === '#E7DFD3') {
      return 'saturate(0.2) brightness(1.26) drop-shadow(1px 2px 4px rgba(3,10,5,0.68))';
    }
    return 'brightness(0.96) contrast(1.06) drop-shadow(1px 2px 4px rgba(3,10,5,0.7))';
  }

  if (category === 'pick') {
    if (variant === 'pinecone' || id === 'pick_pinecone') {
      return 'saturate(0.75) brightness(0.9) contrast(1.06) drop-shadow(1px 2px 4px rgba(3,10,5,0.72))';
    }
    if (variant === 'fern' || id === 'pick_gold_fern') {
      return 'hue-rotate(24deg) saturate(1.08) brightness(1.04) sepia(0.25) drop-shadow(1px 2px 4px rgba(3,10,5,0.72))';
    }
    return 'brightness(0.9) contrast(1.05) drop-shadow(1px 2px 4px rgba(3,10,5,0.72))';
  }

  if (category === 'tinsel') {
    if (id === 'tinsel_silver' || color === '#CBD5E1') {
      return 'saturate(0.08) brightness(1.32) drop-shadow(0px 3px 3px rgba(0,0,0,0.6))';
    }
    if (id === 'tinsel_cranberry' || color === '#991B1B') {
      return 'hue-rotate(-34deg) saturate(2.1) brightness(0.84) drop-shadow(0px 3px 3px rgba(0,0,0,0.6))';
    }
    return 'brightness(0.94) contrast(1.08) drop-shadow(0px 3px 3px rgba(0,0,0,0.6))';
  }

  return 'drop-shadow(1px 2px 3px rgba(0,0,0,0.6))';
}

/** Real studio-photographed ornament graphics centered at (0, 0) */
export const OrnamentGraphics: React.FC<OrnamentGraphicsProps> = ({
  category,
  color,
  variant,
  scale = 1,
  defId,
  showHook = false,
  angle = 0,
  flipX = false,
}) => {
  const baubleImg = useKeyedImage(PHOTO_BAUBLE_SRC, { keyInteriorWhite: false });
  const starImg = useKeyedImage(PHOTO_STAR_SRC, { keyInteriorWhite: true });
  const pickImg = useKeyedImage(PHOTO_PICK_SRC, { keyInteriorWhite: true });
  const tinselImg = useKeyedImage(PHOTO_TINSEL_SRC, { keyInteriorWhite: true });

  const filter = getOrnamentFilter(category, variant, color, defId);
  const parts: string[] = [];
  if (angle !== 0) parts.push(`rotate(${angle})`);
  if (scale !== 1) parts.push(`scale(${scale})`);
  if (flipX) parts.push('scale(-1, 1)');
  const transform = parts.length > 0 ? parts.join(' ') : undefined;

  return (
    <g transform={transform}>
      {showHook && (category === 'bauble' || (category === 'star' && variant !== 'topper')) && (
        <path
          d="M 0 -14 L 0 -19 C 0 -24 5 -24 5 -19.5"
          fill="none"
          stroke="#B49048"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.88"
        />
      )}

      {category === 'bauble' && baubleImg && (
        <image
          href={baubleImg}
          x="-16"
          y="-17"
          width="32"
          height="32"
          preserveAspectRatio="xMidYMid meet"
          style={{ filter }}
        />
      )}

      {category === 'star' && starImg && (
        <g>
          {variant === 'topper' && (
            <circle cx="0" cy="-4" r="24" fill="#FDE68A" fillOpacity="0.22" pointerEvents="none" />
          )}
          <image
            href={starImg}
            x={variant === 'topper' ? -22 : -15}
            y={variant === 'topper' ? -26 : -17}
            width={variant === 'topper' ? 44 : 30}
            height={variant === 'topper' ? 44 : 30}
            preserveAspectRatio="xMidYMid meet"
            style={{ filter }}
          />
        </g>
      )}

      {category === 'pick' && pickImg && (
        <image
          href={pickImg}
          x="-19"
          y="-19"
          width="38"
          height="38"
          preserveAspectRatio="xMidYMid meet"
          style={{ filter }}
        />
      )}

      {category === 'tinsel' && tinselImg && (
        <image
          href={tinselImg}
          x="-26"
          y="-15"
          width="52"
          height="30"
          preserveAspectRatio="xMidYMid meet"
          style={{ filter }}
        />
      )}
    </g>
  );
};

interface OrnamentPreviewProps extends OrnamentGraphicsProps {
  size?: number;
}

export const OrnamentIconSvg: React.FC<OrnamentPreviewProps> = ({
  category,
  color,
  accentColor = '#FEF3C7',
  variant,
  size = 40,
  defId,
}) => {
  const viewBox =
    category === 'tinsel'
      ? '-26 -16 52 32'
      : category === 'star' && variant === 'topper'
        ? '-24 -26 48 52'
        : '-22 -22 44 44';

  return (
    <svg width={size} height={size} viewBox={viewBox} aria-hidden="true">
      <OrnamentGraphics
        category={category}
        color={color}
        accentColor={accentColor}
        variant={variant}
        defId={defId}
      />
    </svg>
  );
};
