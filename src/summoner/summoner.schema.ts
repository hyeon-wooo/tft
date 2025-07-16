import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  ERiotLeagueDivision,
  ERiotPlatform,
  ERiotRankingTierTurbo,
  ERiotRegion,
  ERiotTier,
} from 'src/riot/riot.enum';
import { LeagueEntry } from './league/summoner-league.schema';

class SummonerLeague {
  // 리그포인트
  @Prop({ type: Number, default: 0 })
  lp: number;

  // 순방 수
  @Prop({ type: Number, default: 0 })
  top4: number;

  // 1등 수
  @Prop({ type: Number, default: 0 })
  top1?: number;

  // 게임 수
  @Prop({ type: Number, default: 0 })
  games: number;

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

export type SummonerDocument = HydratedDocument<Summoner>;

@Schema()
export class Summoner {
  // encrypted puuid
  @Prop({ type: String })
  _id: string;

  // 소환사 이름
  @Prop({ type: String })
  name: string;

  // 소환사 태그
  @Prop({ type: String })
  tag: string;

  // 소환사 레벨
  @Prop({ type: Number })
  level: number;

  // 플랫폼 (나라)
  @Prop({ type: String, enum: ERiotPlatform })
  platform: ERiotPlatform;

  // 리전 (대륙)
  @Prop({ type: String, enum: ERiotRegion })
  region: ERiotRegion;

  // 프로필 아이콘 ID. ddragon url과 합쳐서 프로필 아이콘 조회 가능.
  @Prop({ type: Number })
  profileIconId: number;

  @Prop({ type: SummonerLeague, required: false })
  rankLeague?: SummonerLeague;
  @Prop({ type: SummonerLeague, required: false })
  doubleUpLeague?: SummonerLeague;
  @Prop({ type: SummonerLeague, required: false })
  turboLeague?: SummonerLeague;

  // 마지막 전적+리그정보 갱신 시간 (timestamp)
  @Prop({ type: Number, default: Date.now })
  lastUpdatedTs: number;

  @Prop({ type: Boolean, default: false })
  updating: boolean;

  // 마지막으로 불러온 전적의 게임시작시간 (timestamp ms). riot에서 전적 불러올때 이 시간 이후의 게임만 불러오기 위해 사용함.
  @Prop({ type: Number, nullable: true, default: null })
  recentGameTs: number | null;
}

export const SummonerSchema = SchemaFactory.createForClass(Summoner);
