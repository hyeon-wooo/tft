import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { DeckListItemDTO } from 'src/deck/dto/deck.dto';
import { ImageUrlDTO } from 'src/image/dto/image.dto';
import { ItemDTO } from 'src/item/dto/item.dto';
import { TraitDTO } from 'src/trait/dto/trait.dto';

export class ChampCodeDTO {
  @ApiProperty({ description: '챔피언 코드' })
  @IsString()
  code: string;
}

export class ChampStatDTO {
  @ApiProperty({ description: '체력 (1성)' })
  hp1: number;
  @ApiProperty({ description: '체력 (2성)' })
  hp2: number;
  @ApiProperty({ description: '체력 (3성)' })
  hp3: number;

  @ApiProperty({ description: '공격력 (1성)' })
  att1: number;
  @ApiProperty({ description: '공격력 (2성)' })
  att2: number;
  @ApiProperty({ description: '공격력 (3성)' })
  att3: number;

  @ApiProperty({ description: '대미지 (1성)' })
  dps1: number;
  @ApiProperty({ description: '대미지 (2성)' })
  dps2: number;
  @ApiProperty({ description: '대미지 (3성)' })
  dps3: number;

  @ApiProperty({ description: '공격 사거리 (1~5)' })
  attRange: number;
  @ApiProperty({ description: '공격 속도' })
  attSpeed: number;

  @ApiProperty({ description: '방어력' })
  armorPhysical: number;
  @ApiProperty({ description: '마법 저항력' })
  armorMagic: number;

  @ApiProperty({ description: '전투 시작 시의 초기 마나' })
  mana: number;
}
export class ChampSkillDTO {
  @ApiProperty({ description: '스킬 이름' })
  name: string;
  @ApiProperty({ description: '스킬 이름 (한국어)' })
  nameKo: string;

  @ApiProperty({ description: '스킬 설명' })
  descriptions: string[];
  @ApiProperty({ description: '스킬 효과' })
  effects: string[];

  @ApiProperty({ description: '마나소모량' })
  mana: number;

  @ApiProperty({ description: '이미지 URL', type: ImageUrlDTO, nullable: true })
  image: ImageUrlDTO | null;
}
export class ChampSkillBodyDTO extends OmitType(ChampSkillDTO, [
  'image',
  'nameKo',
]) {
  @ApiProperty({ description: '이미지 ID' })
  @IsString()
  imageId: string;
}

export class ChampRecommendItemDTO {
  @ApiProperty({ description: '아이템 배열', type: [ItemDTO] })
  items: ItemDTO[];

  @ApiProperty({ description: '평균순위' })
  avgRank: number;

  @ApiProperty({ description: '순방 확률' })
  top4Rate: number;

  @ApiProperty({ description: '1등 확률' })
  top1Rate: number;

  @ApiProperty({ description: '게임 수' })
  games: number;
}

export class ChampDTO {
  @ApiProperty({ description: '챔피언 ID' })
  _id: string;

  @ApiProperty({
    description: '챔피언 이름',
  })
  name: string;

  @ApiProperty({ description: '챔피언 이름 (한국어)' })
  nameKo: string;

  @ApiProperty({ description: '코스트' })
  tier: number;

  @ApiProperty({
    description: '팀코드 생성용 챔피언코드. 카카오톡 톡게시판의 설명 참고.',
  })
  code: string;

  @ApiProperty({
    description:
      '실제 챔피언인지 아니면 미니언이나 R-080T처럼 챔피언이 아닌지.',
  })
  isRealChamp: boolean;

  @ApiProperty({
    description:
      '원본 이미지 경로 (ddragon baseurl과 합쳐서 사용. 1:1비율이 아니라서 안쓸듯)',
  })
  originalImgPath: string;

  @ApiProperty({ description: '시즌번호 (14, 15 등)' })
  season: number;

  @ApiProperty({ description: 'db에 저장한 시간 (ms timestamp)' })
  ts: number;

  @ApiProperty({ description: '활성화 여부 (활성화된 챔피언만 다룸)' })
  active: boolean;

  @ApiProperty({ description: '이미지 URL', type: ImageUrlDTO, nullable: true })
  image: ImageUrlDTO | null;

  // 능력치
  @ApiProperty({ description: '능력치', type: ChampStatDTO, nullable: true })
  stat: ChampStatDTO | null;

  // 스킬 정보
  @ApiProperty({
    description: '스킬 정보',
    type: ChampSkillDTO,
    nullable: true,
  })
  skill: ChampSkillDTO | null;

  // 챔피언이 속한 특성(시너지)
  @ApiProperty({
    description: '챔피언이 속한 특성(시너지)',
    type: [TraitDTO],
    nullable: true,
  })
  traits: TraitDTO[] | null;

  // 추천 아이템 빌드
  @ApiProperty({
    description: '추천 아이템 빌드',
    type: [ChampRecommendItemDTO],
    nullable: true,
  })
  recommendItems: ChampRecommendItemDTO[] | null;
}

export class ChampTraitSummaryDTO {
  @ApiProperty({ description: '특성(시너지) ID' })
  _id: string;

  @ApiProperty({ description: '특성(시너지) 이름' })
  name: string;

  @ApiProperty({ description: '특성(시너지) 이미지 URL' })
  url: string;
}
export class ChampListItemDTO extends OmitType(ChampDTO, [
  'traits',
  'recommendItems',
  'ts',
  'isRealChamp',
  'active',
  'season',
  'nameKo',
  'originalImgPath',
]) {
  @ApiProperty({
    description: '챔피언이 속한 특성(시너지)',
    type: [ChampTraitSummaryDTO],
    nullable: true,
  })
  traits: ChampTraitSummaryDTO[] | null;
}
export class ChampDetailDTO extends OmitType(ChampDTO, [
  'ts',
  'isRealChamp',
  'nameKo',
  'traits',
]) {
  @ApiProperty({
    description: '챔피언이 속한 특성(시너지)',
    type: [ChampTraitSummaryDTO],
    nullable: true,
  })
  traits: ChampTraitSummaryDTO[] | null;
}
export class ChampDetailResponseDTO {
  @ApiProperty({ description: '챔피언 상세 정보', type: ChampDetailDTO })
  champ: ChampDetailDTO;

  @ApiProperty({
    description: '해당 챔피언이 포함된 덱 목록',
    type: [DeckListItemDTO],
  })
  decks: DeckListItemDTO[];
}

export class ChampListQueryDTO {
  @ApiPropertyOptional({ description: '시즌' })
  @IsNumber()
  @IsOptional()
  season?: number;

  @ApiPropertyOptional({ description: '실제 챔피언 여부. y|n' })
  @IsOptional()
  isRealChamp?: 'y' | 'n';

  @ApiPropertyOptional({ description: '활성화 여부. y|n' })
  @IsOptional()
  active?: 'y' | 'n';
}

export class ConnectImageToChampBodyDTO {
  @ApiProperty({ description: '이미지 ID' })
  @IsString()
  imageId: string;
}

export class ConnectTraitsToChampBodyDTO {
  @ApiProperty({ description: '특성(시너지) ID 배열' })
  @IsArray()
  @IsString({ each: true })
  traitIds: string[];
}

export class ConnectRecommendItemsToChampItemDTO {
  @ApiProperty({ description: '아이템ID 배열' })
  @IsArray()
  @IsString({ each: true })
  itemIds: string[];

  @ApiProperty({ description: '평균순위' })
  @IsNumber()
  avgRank: number;

  @ApiProperty({ description: '순방 확률' })
  @IsNumber()
  top4Rate: number;

  @ApiProperty({ description: '1등 확률' })
  @IsNumber()
  top1Rate: number;

  @ApiProperty({ description: '게임 수' })
  @IsNumber()
  games: number;
}
export class ConnectRecommendItemsToChampBodyDTO {
  @ApiProperty({
    description: '추천 아이템 빌드 배열',
    type: [ConnectRecommendItemsToChampItemDTO],
  })
  @IsArray()
  recommendItems: ConnectRecommendItemsToChampItemDTO[];
}
