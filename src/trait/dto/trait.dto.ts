import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { ChampDTO } from 'src/champ/dto/champ.dto';

class TraitEffectDTO {
  @ApiProperty({ description: '챔피언 수' })
  championCount: number;

  @ApiProperty({ description: '효과 설명' })
  description: string;
}

export class TraitDTO {
  @ApiProperty({ description: '특성 ID' })
  _id: string;

  @ApiProperty({ description: '라이엇에서 부여한 특성 ID' })
  riotId: string;

  @ApiProperty({ description: '특성 이름' })
  name: string;

  @ApiProperty({ description: '설명' })
  descriptions: string[];

  @ApiProperty({ description: '소속 챔피언ID 배열' })
  championIds: string[];

  @ApiProperty({ description: '효과', type: [TraitEffectDTO] })
  effects: TraitEffectDTO[];

  @ApiProperty({ description: '이미지 url' })
  url: string;

  @ApiProperty({
    description: 'tft 버전',
  })
  gameVersion: string;
}

export class TraitListQueryDTO {
  @ApiPropertyOptional({
    description: 'tft 버전. 미전달 시 현재 시스템에 적용된 최신 버전.',
  })
  gameVersion?: string;
}
export class TraitListResponseDTO {
  @ApiProperty({ description: '특성 목록', type: [TraitDTO] })
  list: TraitDTO[];
}

export class TraitUpdateChampionBodyDTO {
  @ApiProperty({ description: '챔피언 ID 배열' })
  championIds: string[];
}

export class TraitUpdateEffectsBodyDTO {
  @ApiProperty({ description: '효과 배열', type: [TraitEffectDTO] })
  effects: TraitEffectDTO[];
}

export class TraitUpdateDescriptionsBodyDTO {
  @ApiProperty({ description: '설명 배열' })
  descriptions: string[];
}
