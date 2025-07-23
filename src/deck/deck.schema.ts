import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Augment } from 'src/augment/augment.schema';
import { Champ } from 'src/champ/champ.schema';
import { Item } from 'src/item/item.schema';
import { ERiotTier } from 'src/riot/riot.enum';

export type DeckDocument = HydratedDocument<Deck>;

class DeckChampion {
  @Prop({ type: Number })
  row: number;
  @Prop({ type: Number })
  col: number;

  @Prop({ type: String, ref: Champ.name })
  champion: string | Champ;

  star: number;

  @Prop({ type: [Types.ObjectId], ref: Item.name })
  items: (Types.ObjectId | Item)[];
}

class DeckLevelInfo {
  level: number;
  champions: DeckChampion[];
}

class DeckStats {
  @Prop({ type: String, enum: ERiotTier })
  tier: ERiotTier;

  @Prop({ type: Number })
  placementAvg: number;
  @Prop({ type: Number })
  top4Rate: number;
  @Prop({ type: Number })
  top1Rate: number;
  @Prop({ type: Number })
  pickRate: number;
}

class DeckCoreChampion {
  // 챔피언
  @Prop({ type: String, ref: Champ.name })
  champion: string | Champ;

  // 첫번째 3신기
  @Prop({ type: [Types.ObjectId], ref: Item.name })
  recommendItems: (Types.ObjectId | Item)[];
  // 대체템 최대 2개
  @Prop({ type: [Types.ObjectId], ref: Item.name })
  alternativeItems: (Types.ObjectId | Item)[];
}

@Schema()
export class Deck {
  @Prop({ type: Types.ObjectId })
  _id: string;

  // 레벨별 챔피언/아이템 배치
  @Prop({ type: [DeckLevelInfo] })
  info: DeckLevelInfo[];

  // 목록에 보여줄 챔피언/아이템 배치. info배열에서 level9 우선, 없으면 가장 높은 level의 info. (level10은 있어도 지정하지않음)
  @Prop({ type: DeckLevelInfo })
  showingInfo: DeckLevelInfo;

  // 추천 레벨업 타이밍
  @Prop({ type: [Object] })
  levelUpRounds: { level: number; round: string }[];

  // 증강체
  @Prop({ type: [Types.ObjectId], ref: Augment.name })
  augments: (Types.ObjectId | Augment)[];

  // 핵심챔프
  @Prop({ type: [DeckCoreChampion] })
  coreChampions: DeckCoreChampion[];

  // 포함된 챔피언ID. 필터용.
  @Prop({ type: [String] })
  allChampionIds: string[];

  // 포함된 아이템ID (Item._id). 필터용.
  @Prop({ type: [Types.ObjectId] })
  allItemIds: Types.ObjectId[];

  // 티어별 승률 등의 통계
  @Prop({ type: [DeckStats], default: [] })
  stats: DeckStats[];

  @Prop({ type: Boolean, default: true })
  active: boolean;
}

export const DeckSchema = SchemaFactory.createForClass(Deck);
