import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotTier,
} from 'src/riot/riot.enum';
import { Match } from '../match.schema';
import { DefaultDocument } from 'src/common/default.schema';

export type MatchParticipantDocument = HydratedDocument<MatchParticipant>;

// 게임 참가자 요약정보. 각 참가자의 꼬마전설이, 챔피언, 등수 등의 상세정보는 match.participants에 임베디드로 저장하고, 이 스키마는 특정 유저의 매치만 쉽게 골라오기 위해 사용함.
// -> 따라서 이 정보는 따로 응답데이터로 내려주지 않으므로 dto도 필요없음
@Schema()
export class MatchParticipant extends DefaultDocument {
  @Prop({ type: Types.ObjectId, auto: true })
  _id: Types.ObjectId;

  // 소환사 puuid
  @Prop({ type: String, index: true })
  puuid: string;

  // sort를 위해 사용하는 필드
  @Prop({ type: String })
  matchId: string;

  @Prop({ type: String, ref: Match.name })
  match: string | Match;

  @Prop({ type: Number })
  season: number;
  @Prop({ type: String, index: true })
  gameVersion: string;
  @Prop({ type: String, enum: ERiotQueueType, index: true })
  queue: ERiotQueueType;
  @Prop({ type: Number })
  placement: number;

  @Prop({ type: [Object] })
  traits: {
    id: string;
    cntUnit: number;
    activeLevel: number;
    colorNum: number;
  }[];

  @Prop({ type: [Object] })
  units: {
    id: string;
    itemIds: string[];
    star: number;
  }[];

  //   // 게임 결과
  //   @Prop({ type: String, enum: ERiotGameType })
  //   gameType: ERiotGameType;
}

export const MatchParticipantSchema =
  SchemaFactory.createForClass(MatchParticipant);
