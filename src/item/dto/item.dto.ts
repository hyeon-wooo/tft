import { ApiProperty } from '@nestjs/swagger';
import { EItemKind } from '../item.enum';
import { ImageUrlDTO } from 'src/common/common.dto';

export class ItemDTO {
  @ApiProperty({ description: '아이템 ID' })
  _id: string;

  @ApiProperty({ description: '아이템 종류', enum: EItemKind })
  kind: EItemKind;

  @ApiProperty({
    description:
      '기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.',
  })
  name: string;

  @ApiProperty({ description: '이름 (한국어)' })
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

  @ApiProperty({ description: '시즌번호 (14, 15 등)' })
  season: number;

  @ApiProperty({ description: 'db에 저장한 시간 (ms timestamp)' })
  ts: number;

  @ApiProperty({ description: '설명', type: [String], nullable: true })
  descriptions: string[] | null;

  @ApiProperty({ description: '효과', type: [String], nullable: true })
  effects: string[] | null;

  @ApiProperty({ description: '이미지 URL', type: ImageUrlDTO, nullable: true })
  image: ImageUrlDTO | null;

  @ApiProperty({
    description: '조합에 필요한 아이템 배열',
    type: [ItemDTO],
    nullable: true,
  })
  needItems: ItemDTO[] | null;
}
