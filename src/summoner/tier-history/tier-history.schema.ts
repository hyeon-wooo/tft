import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { formatDate } from 'src/lib/util/date.util';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotTier,
} from 'src/riot/riot.enum';

export type TierHistoryDocument = HydratedDocument<TierHistory>;

// 티어그래프용 수집데이터. 전적갱신 또는 소환사상세api 호출 시 수집됨. 날짜별로 마지막 하나만 저장.
@Schema()
export class TierHistory {
  @Prop({ type: Types.ObjectId })
  _id: Types.ObjectId;

  // summoner._id
  @Prop({ type: String })
  puuid: string;

  @Prop({ type: String, enum: ERiotQueueType })
  queueType: ERiotQueueType;

  // 시즌
  @Prop({ type: Number, default: 0 })
  season: number;

  // 수집 날짜 (YYYYMMDD)
  @Prop({ type: String })
  date: string;

  // 리그포인트
  @Prop({ type: Number, default: 0 })
  lp: number;

  // 티어
  @Prop({ type: String, enum: ERiotTier, nullable: true, default: null })
  tier: ERiotTier | null;

  // 세부티어 (그마챌은 1로 고정하며, 프론트 단에서는 표시할 필요 없음. 초고속모드는 null)
  @Prop({
    type: String,
    enum: ERiotLeagueDivision,
    nullable: true,
    default: null,
  })
  division: ERiotLeagueDivision | null;

  // 티어 (초고속모드)
  @Prop({
    type: String,
    enum: ERiotRankingTierTurbo,
    nullable: true,
    default: null,
  })
  tierTurbo: ERiotRankingTierTurbo | null;
}

export const TierHistorySchema = SchemaFactory.createForClass(TierHistory);
