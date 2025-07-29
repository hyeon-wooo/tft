import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeckSummaryDTO } from 'src/deck/dto/deck.dto';
import { ImageUrlDTO } from 'src/image/dto/image.dto';

export class TodayPickDTO {
  _id: number;

  @ApiProperty({ description: '이미지', type: ImageUrlDTO })
  image: ImageUrlDTO;

  @ApiProperty({ description: '덱 ID', type: String })
  deckId: string;

  @ApiProperty({ description: '표시할 순서. 낮을 수록 먼저 표시.' })
  sequence: number;

  @ApiProperty({
    description:
      '활성화여부. 덱=active, todaypick=active 인 것만 프론트에 표시함',
  })
  active: boolean;

  @ApiProperty({ description: '게임버전' })
  gameVersion: string;
}

export class TodayPickListQueryDTO {
  @ApiPropertyOptional({
    description: '활성화 여부. 프론트에서 호출 시 무조건 y로 전달.',
  })
  active?: 'y' | 'n';
}

export class TodayPickListResponseDTO {
  @ApiProperty({ description: '투데이 픽 목록', type: [TodayPickDTO] })
  list: TodayPickDTO[];
}

export class TodayPickDetailResponseDTO {
  @ApiProperty({ description: '투데이 픽 상세', type: TodayPickDTO })
  todayPick: TodayPickDTO;

  @ApiProperty({ description: '덱 정보', type: DeckSummaryDTO, nullable: true })
  deck: DeckSummaryDTO | null;
}

export class TodayPickCreateBodyDTO {
  @ApiProperty({ description: '덱 ID', type: String })
  deckId: string;

  @ApiProperty({ description: '표시할 순서. 낮을 수록 먼저 표시.' })
  sequence: number;

  @ApiProperty({ description: '이미지 ID', type: String })
  imageId: string;
}

export class TodayPickUpdateBodyDTO extends TodayPickCreateBodyDTO {}
