import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ImageUrlDTO } from 'src/image/dto/image.dto';
import { EAugmentColor } from '../augment.enum';

export class AugmentDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiProperty({ description: '라이엇에서 관리하는 고유ID' })
  riotId: string;

  @ApiProperty({ description: '증강체 이름' })
  name: string;

  @ApiProperty({ description: '증강체 설명' })
  description: string;

  @ApiProperty({ description: '이미지', type: ImageUrlDTO })
  image: ImageUrlDTO;

  @ApiProperty({ description: '증강체 색상', enum: EAugmentColor })
  color: EAugmentColor;

  @ApiProperty({ description: 'TFT패치버전' })
  ver: string;
}

export class AugmentListQueryDTO {
  @ApiPropertyOptional({ description: 'TFT패치버전. 기본값=현재 패치버전' })
  version?: string;
}
export class AugmentListResponseDTO {
  @ApiProperty({ description: '증강체 목록', type: [AugmentDTO] })
  list: AugmentDTO[];
}
export class AugmentNameUpdateDTO {
  @ApiProperty({ description: '증강체 이름' })
  name: string;
}
export class AugmentDescriptionUpdateDTO {
  @ApiProperty({ description: '증강체 설명' })
  description: string;
}
export class AugmentColorUpdateDTO {
  @ApiProperty({ description: '증강체 색상', enum: EAugmentColor })
  color: EAugmentColor;
}
