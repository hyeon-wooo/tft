import { ApiProperty } from '@nestjs/swagger';
import { ERiotLeagueDivision, ERiotTier } from 'src/riot/riot.enum';

export class LeagueHistoryDTO {
  @ApiProperty({ description: '리그 포인트' })
  lp: number;
  @ApiProperty({ description: '티어', enum: ERiotTier })
  tier: ERiotTier;
  @ApiProperty({
    description: '세부티어. 그마챌은 1로 고정',
    enum: ERiotLeagueDivision,
  })
  division: ERiotLeagueDivision;
  @ApiProperty({ description: '게임 수' })
  games: number;
  @ApiProperty({ description: '1등 수' })
  top1: number;
  @ApiProperty({ description: '순방 수' })
  top4: number;
  @ApiProperty({
    description: '등수 총합. 평균 등수 = placementSum / games',
  })
  placementSum: number;
}
