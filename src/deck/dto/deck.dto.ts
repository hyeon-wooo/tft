import {
  ApiProperty,
  ApiPropertyOptional,
  ApiResponseProperty,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { AugmentDTO } from 'src/augment/dto/augment.dto';
import { ChampDTO } from 'src/champ/dto/champ.dto';
import { ItemDTO } from 'src/item/dto/item.dto';
import { ERiotQueueType, ERiotTier } from 'src/riot/riot.enum';
import { EDeckGrade, EDeckSortField } from '../deck.enum';
import { SortQueryDTO } from 'src/common/common.dto';

class DeckShowingTraitDTO {
  @ApiProperty({ description: '특성ID (Trait.riotId)' })
  traitId: string;
  @ApiProperty({ description: '챔피언 수' })
  count: number;
}

class DeckChampionDTO {
  @ApiProperty({ description: 'row index. 0~3' })
  row: number;
  @ApiProperty({ description: 'col index. 0~6' })
  col: number;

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

class DeckLevelInfoDTO {
  @ApiProperty({ description: '레벨' })
  level: number;

  @ApiProperty({
    description: '챔피언 및 아이템 배치',
    type: [DeckChampionDTO],
  })
  champions: DeckChampionDTO[];

  @ApiProperty({ description: '특성 목록', type: [DeckShowingTraitDTO] })
  traits: DeckShowingTraitDTO[];
}

class DeckStatsDTO {
  @ApiProperty({ description: '티어', enum: ERiotTier })
  tier: ERiotTier;

  @ApiProperty({ description: '순위 합계' })
  placementSum: number;
  @ApiProperty({ description: '상위 4개 확률' })
  top4Sum: number;
  @ApiProperty({ description: '1위 확률' })
  top1Sum: number;
  @ApiProperty({ description: '픽 합계' })
  pickSum: number;

  @ApiProperty({ description: '게임 수' })
  games: number;
}

class DeckCoreChampionDTO {
  // 챔피언
  @ApiProperty({ description: '챔피언ID' })
  championId: string;

  // 첫번째 3신기
  @ApiProperty({ description: '첫번째 3신기', type: [String] })
  recommendItemIds: string[];
  // 대체템 최대 2개
  @ApiProperty({ description: '대체템 최대 2개', type: [String] })
  alternativeItemIds: string[];
}

export class DeckDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiProperty({ description: '이름' })
  name: string;

  @ApiProperty({ description: '게임종류', enum: ERiotQueueType })
  queueType: ERiotQueueType;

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
  PickType(DeckDTO, ['gameVersion', 'teamCode', 'name', 'queueType']),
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
export class DeckListItemStatDTO {
  @ApiProperty({ description: '평균 순위' })
  placementAvg: number;
  @ApiProperty({ description: '순방률' })
  top4Rate: number;
  @ApiProperty({ description: '1위 확률' })
  top1Rate: number;
  @ApiProperty({ description: '픽률' })
  pickRate: number;
}

export class DeckListItemDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiProperty({ description: '등급', enum: EDeckGrade })
  grade: EDeckGrade;

  @ApiProperty({ description: '이름' })
  name: string;

  @ApiProperty({ description: '팀코드' })
  teamCode: string;

  @ApiProperty({ description: '승률 등의 통계', type: DeckListItemStatDTO })
  stat: DeckListItemStatDTO;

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

export class DeckListQueryDTO extends SortQueryDTO {
  @ApiPropertyOptional({ description: '챔피언 이름 필터' })
  championName?: string;

  @ApiPropertyOptional({
    description: '등급 필터. S,A,B,C,D',
    enum: EDeckGrade,
  })
  grade?: EDeckGrade;

  @ApiPropertyOptional({
    description: '게임모드 필터. 기본값=랭겜(TFT)',
    enum: ERiotQueueType,
  })
  queue?: ERiotQueueType;

  @ApiPropertyOptional({ description: '정렬 기준', enum: EDeckSortField })
  sort?: EDeckSortField;

  @ApiPropertyOptional({
    description: '티어 필터. 기본값=다이아',
    enum: ERiotTier,
  })
  tier?: ERiotTier;

  @ApiPropertyOptional({
    description:
      '받아올 최대 개수. 미제공 시 전부 넘겨줌 (덱 데이터는 db에서 조회 시 정렬 및 필터가 까다로워서 모든 덱 데이터를 다 가져와야 하기 때문에 페이지네이션이 불가함)',
  })
  limit?: number;

  @ApiPropertyOptional({
    description: '활성 여부 필터 y | n. (프론트단에서는 무조건 y로 전달)',
  })
  active?: 'y' | 'n';

  @ApiPropertyOptional({
    description:
      '게임버전 활성 여부 필터 y | n. 활성버전에 해당하는 덱만 조회. (프론트단에서는 무조건 y로 전달)',
  })
  versionActive?: 'y' | 'n';
}

export class DeckDetailDTO extends PickType(DeckDTO, [
  '_id',
  'name',
  'queueType',
  'gameVersion',
  'teamCode',
  'info',
  'levelUpRounds',
  'augments',
  'coreChampions',
]) {}

export class DeckDetailResponseDTO {
  @ApiProperty({ description: '덱 상세 정보', type: DeckDetailDTO })
  deck: DeckDetailDTO;
}

export class DeckSummaryDTO extends PickType(DeckDTO, [
  '_id',
  'name',
  'gameVersion',
]) {}
