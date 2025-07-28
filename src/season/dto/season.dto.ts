import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';

export class SeasonDTO {
  @ApiProperty({ description: 'ID' })
  _id: string;

  @ApiPropertyOptional({ description: '관리자 참고용 메모' })
  memo?: string;

  @ApiProperty({ description: '시즌번호' })
  season: number;

  @ApiProperty({ description: '시즌명' })
  name: string;
}

export class SeasonListResponseDTO {
  @ApiProperty({ description: '시즌 목록', type: [SeasonDTO] })
  list: SeasonDTO[];
}

export class SeasonCreateBodyDTO extends OmitType(SeasonDTO, ['_id']) {}
export class SeasonUpdateBodyDTO extends SeasonCreateBodyDTO {}
