import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Item } from 'src/item/item.schema';
import { RiotMatchParticipantDTO } from 'src/riot/dtos/riot.match.dto';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotTier,
} from 'src/riot/riot.enum';

export type MatchDocument = HydratedDocument<Match>;

export class MatchParticipantTactician {
  @Prop({ type: String })
  name: string;

  @Prop({ type: String })
  url: string;
}
export class MatchParticipantTrait {
  // trait._id. 프론트단에선 모든 특성정보를 api로 받아오고, 이 아이디를 토대로 특성 이름이나 url등을 확인해서 화면에 표시해주면 됨.
  @Prop({ type: String })
  id: string;

  // 유닛 수
  @Prop({ type: Number })
  cntUnit: number;

  // 활성화 단계. 0=활성화안됨. 1,2,...
  @Prop({ type: Number })
  activeLevel: number;

  // 특성 색상을 구분하기 위해 라이엇에서 제공하는 정수값. cntUnit이나 activeLevel 등을 따져서 계산하는 듯함. TODO: 어떤 정수가 어떤 색상인지는 롤체지지에서의 색깔+실제데이터 비교해서 확인해야함.
  @Prop({ type: Number })
  colorNum: number;
}
export class MatchParticipantUnit {
  // 챔피언ID. 예: TFT14_Sylas. 모든 챔피언 정보를 api로 받아오고, 이 id를 토대로 이름이나 url등을 확인해서 화면에 표시해주면 됨.
  @Prop({ type: String })
  id: string;
  // 장착한 아이템
  @Prop({ type: [String], ref: Item.name })
  items: (string | Item)[];
  // 몇성인지
  @Prop({ type: Number })
  star: number;
}

export class MatchParticipant {
  @Prop({ type: String })
  puuid: string;

  @Prop({ type: String })
  name: string;

  @Prop({ type: String })
  tag: string;

  @Prop({ type: Number })
  gold: number;

  @Prop({ type: String })
  lastRound: string; // 1-1, 2-3 등. last_round index를 토대로 계산해서 내려줌s

  @Prop({ type: Number })
  level: number;

  @Prop({ type: Number })
  placement: number;

  @Prop({ type: Number })
  deal: number;

  @Prop({ type: MatchParticipantTactician })
  tactician: MatchParticipantTactician;

  @Prop({ type: [MatchParticipantTrait] })
  traits: MatchParticipantTrait[];

  @Prop({ type: [MatchParticipantUnit] })
  units: MatchParticipantUnit[];
}

@Schema()
export class Match {
  // riot에서 제공하는 match id
  @Prop({ type: String })
  _id: string;

  // 게임모드 종류
  @Prop({ type: String, enum: ERiotQueueType })
  queueType: ERiotQueueType;

  // 게임 시작시간 (timestamp milliseconds)
  @Prop({ type: Number })
  ts: number;

  // 게임 시간 (초)
  @Prop({ type: Number })
  gameLength: number;

  // 시즌 번호
  @Prop({ type: Number })
  season: number;

  @Prop({ type: [MatchParticipant] })
  participants: MatchParticipant[];

  // 해당 게임의 버전 (15.13.1, 14.18.1 등. major.minor까지만.)
  @Prop({ type: String, index: true })
  ver: string;

  //   // 게임 결과
  //   @Prop({ type: String, enum: ERiotGameType })
  //   gameType: ERiotGameType;
}

export const MatchSchema = SchemaFactory.createForClass(Match);
