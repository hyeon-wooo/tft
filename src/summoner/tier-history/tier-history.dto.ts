import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  ERiotLeagueDivision,
  ERiotRankingTierTurbo,
  ERiotTier,
} from 'src/riot/riot.enum';

export class TierHistoryDTO {
  @ApiProperty({ description: '티어' })
  tier: ERiotTier;
  @ApiProperty({ description: '세부티어' })
  division: ERiotLeagueDivision;
  @ApiProperty({
    description: '티어 (초고속모드)',
    nullable: true,
    default: null,
  })
  tierTurbo: ERiotRankingTierTurbo | null;
  @ApiProperty({ description: '리그포인트' })
  lp: number;
  @ApiProperty({ description: '날짜 (YYYYMMDD)' })
  date: string;
}

export class TierHistoryRecentDTO extends OmitType(TierHistoryDTO, ['date']) {}
