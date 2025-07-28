import {
  ApiProperty,
  ApiResponseProperty,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { AugmentDTO } from 'src/augment/dto/augment.dto';
import { ChampDTO } from 'src/champ/dto/champ.dto';
import { ItemDTO } from 'src/item/dto/item.dto';
import { ERiotTier } from 'src/riot/riot.enum';

class DeckChampionDTO {
  @ApiProperty({ description: 'row index. 0~3' })
  row: number;
  @ApiProperty({ description: 'col index. 0~6' })
  col: number;

  @ApiProperty({ description: '챔피언', type: ChampDTO })
  champion: ChampDTO;

  @ApiProperty({ description: '별 등급' })
  star: number;

  @ApiProperty({ description: '장착 아이템', type: [ItemDTO] })
  items: ItemDTO[];
}

class DeckLevelInfoDTO {
  @ApiProperty({ description: '레벨' })
  level: number;

  @ApiProperty({
    description: '챔피언 및 아이템 배치',
    type: [DeckChampionDTO],
  })
  champions: DeckChampionDTO[];
}

class DeckStatsDTO {
  @ApiProperty({ description: '티어', enum: ERiotTier })
  tier: ERiotTier;

  @ApiProperty({ description: '평균 순위' })
  placementAvg: number;
  @ApiProperty({ description: '순방 확률' })
  top4Rate: number;
  @ApiProperty({ description: '1위 확률' })
  top1Rate: number;
  @ApiProperty({ description: '픽률' })
  pickRate: number;
}

class DeckCoreChampionDTO {
  // 챔피언
  @ApiProperty({ description: '챔피언', type: ChampDTO })
  champion: ChampDTO;

  // 첫번째 3신기
  @ApiProperty({ description: '첫번째 3신기', type: [ItemDTO] })
  recommendItems: ItemDTO[];
  // 대체템 최대 2개
  @ApiProperty({ description: '대체템 최대 2개', type: [ItemDTO] })
  alternativeItems: ItemDTO[];
}

export class DeckDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiProperty({ description: '이름' })
  name: string;

  // 레벨별 챔피언/아이템 배치
  @ApiProperty({
    description: '레벨별 챔피언/아이템 배치',
    type: [DeckLevelInfoDTO],
  })
  info: DeckLevelInfoDTO[];

  // 목록에 보여줄 챔피언/아이템 배치. info배열에서 level9 우선, 없으면 가장 높은 level의 info. (level10은 있어도 지정하지않음)
  @ApiProperty({
    description: '목록에 보여줄 챔피언/아이템 배치',
    type: DeckLevelInfoDTO,
  })
  showingInfo: DeckLevelInfoDTO;

  // 추천 레벨업 타이밍
  @ApiProperty({ description: '추천 레벨업 타이밍', type: [Object] })
  levelUpRounds: { level: number; round: string }[];

  // 증강체
  @ApiProperty({ description: '증강체', type: [AugmentDTO] })
  augments: AugmentDTO[];

  @ApiProperty({ description: '핵심챔프', type: [DeckCoreChampionDTO] })
  coreChampions: DeckCoreChampionDTO[];

  // 포함된 챔피언ID. 필터용.
  @ApiProperty({ description: '포함된 챔피언ID. 필터용.', type: [String] })
  allChampionIds: string[];

  // 포함된 아이템ID (Item._id). 필터용.
  @ApiProperty({
    description: '포함된 아이템ID (Item.riotId). 필터용.',
    type: [String],
  })
  allItemRiotIds: string[];

  // 티어별 승률 등의 통계
  @ApiProperty({ description: '티어별 승률 등의 통계', type: [DeckStatsDTO] })
  stats: DeckStatsDTO[];

  @ApiProperty({ description: '활성 여부', default: true })
  active: boolean;

  @ApiProperty({ description: '게임버전' })
  gameVersion: string;

  @ApiProperty({ description: '팀코드' })
  teamCode: string;
}

class DeckCreateChampionDTO {
  @ApiProperty({ description: 'row index. 0~3' })
  row: number;
  @ApiProperty({ description: 'col index. 0~6' })
  col: number;

  @ApiProperty({ description: '챔피언' })
  championId: string;

  @ApiProperty({ description: '별 등급' })
  star: number;

  @ApiProperty({ description: '장착 아이템', type: [String] })
  itemIds: string[];
}
class DeckCreateLevelInfoDTO {
  @ApiProperty({ description: '레벨' })
  level: number;

  @ApiProperty({
    description: '챔피언 및 아이템 배치',
    type: [DeckCreateChampionDTO],
  })
  champions: DeckCreateChampionDTO[];
}
class DeckCreateCoreChampionDTO {
  @ApiProperty({ description: '챔피언ID' })
  championId: string;

  @ApiProperty({
    description: '첫번째 3신기 ID 배열 (Item.riotId)',
    type: [String],
  })
  recommendItemIds: string[];

  @ApiProperty({
    description: '대체템 최대 2개 ID 배열 (Item.riotId)',
    type: [String],
  })
  alternativeItemIds: string[];
}
export class DeckCreateBodyDTO extends PartialType(
  PickType(DeckDTO, ['gameVersion', 'teamCode', 'name']),
) {
  @ApiProperty({ description: '증강체ID배열', type: [String] })
  augmentIds: string[];

  @ApiProperty({ description: '추천 레벨업 타이밍', type: [Object] })
  levelUpRounds: { level: number; round: string }[];

  @ApiProperty({
    description: '레벨별 챔피언/아이템 배치',
    type: [DeckCreateLevelInfoDTO],
  })
  info: DeckCreateLevelInfoDTO[];

  @ApiProperty({ description: '핵심챔프', type: [DeckCreateCoreChampionDTO] })
  coreChampions: DeckCreateCoreChampionDTO[];

  @ApiProperty({ description: '티어별 승률 등의 통계', type: [DeckStatsDTO] })
  stats: DeckStatsDTO[];
}

class DeckShowingTraitDTO {
  @ApiProperty({ description: '특성ID (Trait.riotId)' })
  traitId: string;
  @ApiProperty({ description: '챔피언 수' })
  count: number;
}
class DeckListItemChampionDTO {
  @ApiProperty({ description: '챔피언ID' })
  championId: string;

  @ApiProperty({ description: '별 등급' })
  star: number;

  @ApiProperty({
    description: '장착 아이템 ID 배열 (Item.riotId)',
    type: [String],
  })
  itemIds: string[];
}

export class DeckListItemDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiProperty({ description: '이름' })
  name: string;

  @ApiProperty({ description: '팀코드' })
  teamCode: string;

  @ApiProperty({ description: '승률 등의 통계', type: DeckStatsDTO })
  stat: DeckStatsDTO;

  @ApiProperty({
    description: '목록에 보여줄 챔피언/아이템 배치',
    type: [DeckListItemChampionDTO],
  })
  champions: DeckListItemChampionDTO[];

  @ApiProperty({
    description: '목록에 보여줄 특성 목록',
    type: [DeckShowingTraitDTO],
  })
  traits: DeckShowingTraitDTO[];
}
