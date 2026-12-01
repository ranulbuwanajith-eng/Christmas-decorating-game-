export type GameScreen = 'TITLE' | 'PLAYING' | 'COMPLETE';

export type RoomView = 'LIVING_ROOM' | 'STORAGE_ROOM';

export type StageId =
  | 'FETCH_TREE'
  | 'ASSEMBLE_FLUFF_TREE'
  | 'FETCH_TREE_BOX'
  | 'STRING_LIGHTS'
  | 'TRIM_TREE'
  | 'FETCH_NATIVITY'
  | 'PLACE_CRECHE_AND_HAY'
  | 'ARRANGE_NATIVITY'
  | 'ROOM_COMPLETE';

export type OrnamentCategory = 'bauble' | 'tinsel' | 'star' | 'pick';

export interface OrnamentDefinition {
  id: string;
  category: OrnamentCategory;
  name: string;
  color: string;
  accentColor?: string;
  variant: string;
  maxCount: number;
}

export interface PlacedOrnament {
  instanceId: string;
  defId: string;
  category: OrnamentCategory;
  name: string;
  color: string;
  accentColor?: string;
  variant: string;
  /** Tree-local SVG coordinates (viewBox 0 0 1200 720) */
  x: number;
  y: number;
  /** Used for tinsel wrap endpoints and organic ornament tilt */
  tier?: number;
  scale?: number;
  angle?: number;
  wrapStartX?: number;
  wrapStartY?: number;
  wrapEndX?: number;
  wrapEndY?: number;
}

export type NativityCategory = 'holy_family' | 'shepherds_flock' | 'magi_caravan' | 'celestial';

export type NativityFigureKind =
  | 'baby_jesus'
  | 'mary'
  | 'joseph'
  | 'donkey'
  | 'ox'
  | 'shepherd'
  | 'lamb'
  | 'sheep'
  | 'magi'
  | 'camel'
  | 'angel'
  | 'star_of_bethlehem';

export interface NativityStatueDefinition {
  id: string;
  kind: NativityFigureKind;
  name: string;
  category: NativityCategory;
  variant: number;
  /** Ideal default position in the Nativity Table coordinate space (0..560 x 0..380) */
  idealX: number;
  idealY: number;
  scale: number;
  flipX?: boolean;
}

export interface PlacedNativityStatue {
  id: string;
  x: number;
  y: number;
}

export interface StorageItemState {
  treeStandFetched: boolean;
  treeBottomFetched: boolean;
  treeMiddleFetched: boolean;
  treeTopFetched: boolean;
  ornamentBoxFetched: boolean;
  crecheFetched: boolean;
  nativityBoxFetched: boolean;
}

export interface TreeAssemblyState {
  standPlaced: boolean;
  bottomPlaced: boolean;
  middlePlaced: boolean;
  topPlaced: boolean;
  /** 6 fluff zones (2 per tier: left & right) */
  fluffedZones: boolean[];
  /** 5 light strand segments */
  lightSegmentsStrung: boolean[];
  lightsMode: 'steady' | 'twinkle';
}

export interface NativityState {
  crechePlacedOnTable: boolean;
  /** 0..3 bundles of hay filled into the creche */
  hayBundlesFilled: number;
  placedStatues: PlacedNativityStatue[];
}
