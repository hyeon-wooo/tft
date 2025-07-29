import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { DefaultDocument } from 'src/common/default.schema';
import { ERiotQueueType, ERiotTier } from 'src/riot/riot.enum';

export type DeckDocument = HydratedDocument<Deck>;

class DeckShowingTrait {
  // Trait.riotId
  @Prop({ type: String })
  traitId: string;
  @Prop({ type: Number })
  count: number;
}

class DeckChampion {
  @Prop({ type: Number })
  row: number;
  @Prop({ type: Number })
  col: number;

  @Prop({ type: String })
  championId: string;

  @Prop({ type: Number })
  star: number;

  @Prop({ type: [String] })
  itemIds: string[];
}

class DeckLevelInfo {
  @Prop({ type: Number })
  level: number;

  @Prop({ type: [DeckChampion] })
  champions: DeckChampion[];

  @Prop({ type: [DeckShowingTrait] })
  traits: DeckShowingTrait[];
}

export class DeckStats {
  @Prop({ type: String, enum: ERiotTier })
  tier: ERiotTier;

  // RiotTierPriority[tier]
  @Prop({ type: Number })
  tierPriority: number;

  @Prop({ type: Number })
  placementSum: number;
  @Prop({ type: Number })
  top4Sum: number;
  @Prop({ type: Number })
  top1Sum: number;
  @Prop({ type: Number })
  pickSum: number;

  @Prop({ type: Number })
  games: number;
}

class DeckCoreChampion {
  // 챔피언
  @Prop({ type: String })
  championId: string;

  // 첫번째 3신기
  @Prop({ type: [String] })
  recommendItemIds: string[];
  // 대체템 최대 2개
  @Prop({ type: [String] })
  alternativeItemIds: string[];
}

@Schema()
export class Deck extends DefaultDocument {
  @Prop({ type: Types.ObjectId })
  _id: Types.ObjectId;

  // 게임종류
  @Prop({ type: String, enum: ERiotQueueType, default: ERiotQueueType.TFT })
  queueType: ERiotQueueType;

  // 덱 이름
  @Prop({ type: String, nullable: true, default: null })
  name: string | null;

  // 레벨별 챔피언/아이템 배치
  @Prop({ type: [DeckLevelInfo] })
  info: DeckLevelInfo[];

  // 목록에 보여줄 챔피언/아이템 배치. info배열에서 level9 우선, 없으면 가장 높은 level의 info. (level10은 있어도 지정하지않음)
  @Prop({ type: DeckLevelInfo })
  showingInfo: DeckLevelInfo;

  // 추천 레벨업 타이밍
  @Prop({ type: [Object] })
  levelUpRounds: { level: number; round: string }[];

  // 증강체 (Augment.riotId)
  @Prop({ type: [String] })
  augmentIds: string[];

  // 핵심챔프
  @Prop({ type: [DeckCoreChampion] })
  coreChampions: DeckCoreChampion[];

  // 포함된 챔피언ID. 필터용.
  @Prop({ type: [String] })
  allChampionIds: string[];

  // 포함된 아이템ID (Item.riotId). 필터용.
  @Prop({ type: [String] })
  allItemRiotIds: string[];

  // 티어별 승률 등의 통계
  @Prop({ type: [DeckStats], default: [] })
  stats: DeckStats[];

  @Prop({ type: Boolean, default: true })
  active: boolean;

  @Prop({ type: String })
  gameVersion: string;

  @Prop({ type: String })
  teamCode: string;
}

export const DeckSchema = SchemaFactory.createForClass(Deck);
