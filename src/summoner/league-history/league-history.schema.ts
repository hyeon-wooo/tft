import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { formatDate } from 'src/lib/util/date.util';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotTier,
} from 'src/riot/riot.enum';

export type LeagueHistoryDocument = HydratedDocument<LeagueHistory>;

// 시즌별 랭겜 성적. 전적갱신할때마다 추가 또는 갱신되며, 개인전적페이지 상단에 보여주기 위한 데이터로 시즌별 1개씩만 저장함.
@Schema()
export class LeagueHistory {
  @Prop({ type: Types.ObjectId })
  _id: Types.ObjectId;

  // summoner._id
  @Prop({ type: String })
  puuid: string;

  // 시즌
  @Prop({ type: Number, default: 0 })
  season: number;

  // 리그포인트
  @Prop({ type: Number, default: 0 })
  lp: number;

  // 티어
  @Prop({ type: String, enum: ERiotTier, nullable: true, default: null })
  tier: ERiotTier | null;

  // 세부티어 (그마챌은 1로 고정하며, 프론트 단에서는 표시할 필요 없음)
  @Prop({
    type: String,
    enum: ERiotLeagueDivision,
    nullable: true,
    default: null,
  })
  division: ERiotLeagueDivision | null;

  // 게임 수
  @Prop({ type: Number, default: 0 })
  games: number;
  // 순방 수
  @Prop({ type: Number, default: 0 })
  top4: number;
  // 우승 수
  @Prop({ type: Number, default: 0 })
  top1: number;
  // 등수 총합. 전적갱신 시 append됨. 평균등수 = placementSum / games
  @Prop({ type: Number, default: 0 })
  placementSum: number;
}

export const LeagueHistorySchema = SchemaFactory.createForClass(LeagueHistory);
