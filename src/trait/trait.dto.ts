import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TraitDTO {
  @ApiProperty({ description: '특성 ID' })
  _id: string;

  @ApiProperty({ description: '특성 이름' })
  name: string;

  @ApiProperty({ description: '특성 이름 (한국어)' })
  nameKo: string;

  @ApiProperty({ description: '설명' })
  descriptions: string[];

  @ApiProperty({ description: '소속 챔피언ID 배열' })
  championIds: string[];

  @ApiProperty({ description: '이미지 경로 (ddragon baseurl과 합쳐서 사용)' })
  imgPath: string;

  @ApiProperty({
    description: 'tft 버전 (ddragon에서 tactician 불러올 때 사용한 버전)',
  })
  ver: string;
}
