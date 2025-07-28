import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { EItemKind } from '../item.enum';
import { ImageUrlDTO } from 'src/image/dto/image.dto';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class ItemDTO {
  @ApiProperty({ description: '아이템 ID (db에서 관리하는 고유ID)' })
  _id: string;

  @ApiProperty({
    description:
      '아이템 ID (라이엇에서 지정하는 고유ID. 같은 아이템ID를 쓰더라도 버전에 따라 다른 아이템이 되는 경우가 있어서 _id와 별도로 사용.)',
  })
  riotId: string;

  @ApiProperty({
    description:
      '아이템 종류. normal=일반, symbol=상징, artifact=유물, shining=찬란, support=지원, unique=특성, unknown=미지정',
    enum: EItemKind,
  })
  kind: EItemKind;

  @ApiProperty({
    description: '아이템 이름',
  })
  name: string;

  @ApiProperty({ description: '아이템 이름 (한국어)' })
  nameKo: string;

  @ApiProperty({
    description:
      '원본 이미지 경로 (ddragon baseurl과 합쳐서 사용. 1:1비율이 아니라서 안쓸듯)',
  })
  originalImgPath: string;

  @ApiProperty({
    description: '활성화 여부 (활성화된 아이템만 다룸)',
    type: Boolean,
    default: true,
  })
  active?: boolean;

  // @ApiProperty({ description: '시즌번호 (14, 15 등)' })
  // season: number;

  // @ApiProperty({ description: 'db에 저장한 시간 (ms timestamp)' })
  // ts: number;

  @ApiProperty({ description: '버전' })
  gameVersion: string;

  @ApiProperty({ description: '설명', type: [String], nullable: true })
  descriptions: string[] | null;

  @ApiProperty({ description: '효과', type: [String], nullable: true })
  effects: string[] | null;

  @ApiProperty({ description: '이미지 URL', type: ImageUrlDTO, nullable: true })
  image: ImageUrlDTO | null;

  // @ApiProperty({
  //   description: '조합에 필요한 아이템 배열',
  //   type: [ItemDTO],
  //   nullable: true,
  // })
  // needItems: ItemDTO[] | null;

  @ApiProperty({
    description: '하위아이템ID 배열',
    type: [String],
    nullable: true,
  })
  subItemRiotIds: string[] | null;
}

export class ItemListQueryDTO {
  @ApiPropertyOptional({
    description: '게임버전. 기본값=현재 시스템에 반영된 최신 게임버전',
  })
  @IsString()
  @IsOptional()
  gameVersion?: string;

  @ApiPropertyOptional({ description: '활성화 여부. y|n' })
  @IsOptional()
  active?: 'y' | 'n';
}
export class ItemListItemDTO extends OmitType(ItemDTO, [
  'originalImgPath',
  'nameKo',
]) {}
export class ItemListResponseDTO {
  @ApiProperty({ description: '아이템 목록', type: [ItemListItemDTO] })
  list: ItemListItemDTO[];
}

export class UpdateItemDescriptionsBodyDTO {
  @ApiProperty({ description: '설명 배열' })
  @IsArray()
  descriptions: string[];
}

export class UpdateItemEffectsBodyDTO {
  @ApiProperty({ description: '효과 배열' })
  @IsArray()
  effects: string[];
}

export class UpdateItemNeedItemsBodyDTO {
  @ApiProperty({ description: '하위아이템 ID 배열' })
  @IsArray()
  riotIds: string[];
}
