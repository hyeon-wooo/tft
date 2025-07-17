import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotTier,
} from 'src/riot/riot.enum';

export type RankingDocument = HydratedDocument<Ranking>;

@Schema()
export class Ranking {
  @Prop()
  _id: string;

  // 소환사 puuid
  @Prop()
  puuid: string;

  // 게임모드 종류
  @Prop({ type: String, enum: ERiotQueueType, index: true })
  queueType: ERiotQueueType;
  // 소환사 이름
  @Prop({ type: String })
  name: string;
  // 소환사 태그
  @Prop({ type: String })
  tag: string;

  // 랭킹 업데이트 시간. 업데이트마다 이전 ts를 기억해뒀다가 최신 데이터 insert 완료되면 이걸로 필터 걸어서 이전꺼 다 지움.
  @Prop({ type: Number })
  ts: number;
  // 활성화 여부
  @Prop({ type: Boolean, default: true })
  active: boolean;

  // 티어 (랭겜, 더블업)
  @Prop({ type: String, enum: ERiotTier, nullable: true, index: true })
  tier: ERiotTier | null;
  // 세부티어 (그마챌은 1로 고정. 초고속은 null)
  @Prop({ type: String, enum: ERiotLeagueDivision, nullable: true })
  division: ERiotLeagueDivision | null;
  // 티어 (초고속)
  @Prop({ type: String, enum: ERiotRankingTierTurbo, nullable: true })
  tierTurbo: ERiotRankingTierTurbo | null;

  @Prop({ type: Number })
  lp: number;
  @Prop({ type: Number })
  top4: number;
  @Prop({ type: Number })
  games: number;
}

export const RankingSchema = SchemaFactory.createForClass(Ranking);
