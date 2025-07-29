import {
  ApiProperty,
  ApiPropertyOptional,
  IntersectionType,
  PickType,
} from '@nestjs/swagger';
import { ChampDetailDTO, ChampDTO } from 'src/champ/dto/champ.dto';
import { ListQueryDTO } from 'src/common/common.dto';
import { ItemDTO } from 'src/item/dto/item.dto';
import { RiotMatchParticipantDTO } from 'src/riot/dtos/riot.match.dto';
import { ERiotQueueType } from 'src/riot/riot.enum';
import { TraitDTO } from 'src/trait/dto/trait.dto';

export class MatchParticipantTacticianDTO {
  @ApiProperty({ description: '꼬마전설이 이름' })
  name: string;
  @ApiProperty({ description: '꼬마전설이 이미지 url' })
  url: string;
}
export class MatchParticipantTraitDTO {
  @ApiProperty({
    description:
      '특성ID. 프론트단에선 모든 특성정보를 api로 받아오고, 이 아이디를 토대로 특성 이름이나 url등을 확인해서 화면에 표시해주면 됨.',
  })
  id: string;

  @ApiProperty({ description: '유닛 수' })
  cntUnit: number;

  @ApiProperty({ description: '활성화 단계. 1,2,...' })
  activeLevel: number;

  @ApiProperty({
    description:
      '특성 색상을 구분하기 위해 라이엇에서 제공하는 정수값. 롤체지지 기준 1=브론즈색, 2=은색, 3=오랜지색, 4=금색',
  })
  colorNum: number;
}

export class MatchParticipantUnitDTO {
  @ApiProperty({
    description:
      '챔피언ID. 예: TFT14_Sylas. 프론트단에선 모든 챔피언정보를 api로 받아오고, 이 아이디를 토대로 챔피언 이름이나 url등을 확인해서 화면에 표시해주면 됨.',
  })
  id: string;
  @ApiProperty({
    description:
      '장착한 아이템ID배열. 프론트단에선 모든 아이템정보를 api로 받아오고, 이 아이디를 토대로 아이템 이름이나 url등을 확인해서 화면에 표시해주면 됨.',
    type: [String],
  })
  itemIds: string[];
  @ApiProperty({ description: '몇성인지' })
  star: number;
}

export class MatchParticipantDTO {
  @ApiProperty({
    description: 'encrypted puuid',
  })
  puuid: string;
  @ApiProperty({ description: '소환사 이름' })
  name: string;
  @ApiProperty({ description: '소환사 태그' })
  tag: string;

  @ApiProperty({ description: '남은 골드' })
  gold: number;
  @ApiProperty({ description: '마지막 라운드' })
  lastRound: string; // 1-1, 2-3 등. last_round index를 토대로 계산해서 내려줌s
  @ApiProperty({ description: '도달한 레벨' })
  level: number;
  @ApiProperty({ description: '순위' })
  placement: number;
  @ApiProperty({ description: '딜량' })
  deal: number;

  @ApiProperty({
    description: '꼬마전설이',
    type: MatchParticipantTacticianDTO,
  })
  tactician: MatchParticipantTacticianDTO;

  @ApiProperty({
    description: '활성화된 특성들',
    type: [MatchParticipantTraitDTO],
  })
  traits: MatchParticipantTraitDTO[];

  @ApiProperty({ description: '유닛들', type: [MatchParticipantUnitDTO] })
  units: MatchParticipantUnitDTO[];
}

export class MatchDTO {
  @ApiProperty({
    description: 'match id',
  })
  _id: string;

  @ApiProperty({
    enum: ERiotQueueType,
    enumName: 'ERiotQueueType',
    description:
      '게임모드 종류. NORMAL_TFT=일겜, RANKED_TFT=랭겜, RANKED_TFT_DOUBLE_UP=더블업, RANKED_TFT_TURBO=초고속',
  })
  queue: ERiotQueueType; // riot에서 제공한 queue id를 queue type으로 convert해서 내려줌.

  @ApiProperty({
    description: '시즌 번호',
  })
  season: number;

  @ApiProperty({
    description: '게임 시작 시간. timestamp: milliseconds',
  })
  ts: number;

  @ApiProperty({
    description: '게임 진행 시간. 초',
  })
  gameLength: number;

  @ApiProperty({
    description: '참가자들 상세 정보',
    type: [MatchParticipantDTO],
  })
  participants: MatchParticipantDTO[];
}

export class MatchListItemTraitDTO {
  @ApiProperty({
    description: '특성 정보',
    type: TraitDTO,
  })
  trait: TraitDTO;

  @ApiProperty({ description: '유닛 수' })
  cntUnit: number;

  @ApiProperty({ description: '활성화 단계. 1,2,...' })
  activeLevel: number;

  @ApiProperty({
    description:
      '특성 색상을 구분하기 위해 라이엇에서 제공하는 정수값. 롤체지지 기준 1=브론즈색, 2=은색, 3=오랜지색, 4=금색',
  })
  colorNum: number;
}
export class MatchListItemUnitDTO {
  @ApiProperty({ description: '챔피언 정보' })
  champion: ChampDetailDTO;
  @ApiProperty({ description: '몇성인지' })
  star: number;
  @ApiProperty({ description: '장착한 아이템들', type: [ItemDTO] })
  items: ItemDTO[];
}
export class MatchListItemDTO {
  @ApiProperty({ description: 'match id' })
  _id: string;
  @ApiProperty({ description: '게임 진행 시간. 초' })
  gameLength: number;
  @ApiProperty({ description: '게임 시작 시간. timestamp: milliseconds' })
  ts: number;
  @ApiProperty({
    enum: ERiotQueueType,
    enumName: 'ERiotQueueType',
    description:
      '게임모드 종류. NORMAL_TFT=일겜, RANKED_TFT=랭겜, RANKED_TFT_DOUBLE_UP=더블업, RANKED_TFT_TURBO=초고속',
  })
  queue: ERiotQueueType;

  @ApiProperty({ description: '도달한 레벨' })
  level: number;
  @ApiProperty({ description: '순위' })
  placement: number;
  @ApiProperty({
    description: '활성화된 특성들',
    type: [MatchListItemTraitDTO],
  })
  traits: MatchListItemTraitDTO[];
  @ApiProperty({ description: '유닛들', type: [MatchListItemUnitDTO] })
  units: MatchListItemUnitDTO[];
}

export class MatchListQueryDTO extends ListQueryDTO {
  @ApiPropertyOptional({
    enum: ERiotQueueType,
    enumName: 'ERiotQueueType',
    description:
      '게임모드 종류. NORMAL_TFT=일겜, RANKED_TFT=랭겜, RANKED_TFT_DOUBLE_UP=더블업, RANKED_TFT_TURBO=초고속. 미지정 시 전체.',
  })
  queue: ERiotQueueType;
}
export class MatchListResponseDTO {
  @ApiProperty({
    description: '총 개수',
  })
  totalCount?: number;

  @ApiProperty({
    description: '매치 목록',
    type: [MatchListItemDTO],
  })
  list: MatchListItemDTO[];
}

export class MatchDetailParticipantDTO extends PickType(MatchListItemDTO, [
  'traits',
  'units',
]) {
  @ApiProperty({ description: '도달한 레벨' })
  level: number;
  @ApiProperty({ description: '순위' })
  placement: number;
  @ApiProperty({ description: '딜량' })
  deal: number;
  @ApiProperty({ description: '마지막 라운드' })
  lastRound: string;
  @ApiProperty({ description: '남은 골드' })
  gold: number;
  @ApiProperty({ description: '소환사 이름' })
  name: string;
  @ApiProperty({ description: '소환사 태그' })
  tag: string;
  @ApiProperty({
    description: '꼬마전설이',
    type: MatchParticipantTacticianDTO,
  })
  tactician: MatchParticipantTacticianDTO;
}

export class MatchDetailResponseDTO extends IntersectionType(
  PickType(MatchDTO, ['queue', 'ts', 'gameLength', 'season']),
) {
  @ApiProperty({
    description: '참가자들 상세 정보',
    type: [MatchDetailParticipantDTO],
  })
  participants: MatchDetailParticipantDTO[];
}
