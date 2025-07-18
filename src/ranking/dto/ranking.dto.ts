import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotTier,
} from 'src/riot/riot.enum';

export class RankingListItemDTO {
  @ApiProperty({ description: '소환사 puuid' })
  puuid: string;
  @ApiProperty({ description: '소환사 이름' })
  name: string;
  @ApiProperty({ description: '소환사 태그' })
  tag: string;
  @ApiProperty({ description: '티어', enum: ERiotTier })
  tier: ERiotTier | null;
  @ApiProperty({ description: '세부티어', enum: ERiotLeagueDivision })
  division: ERiotLeagueDivision | null;
  @ApiProperty({ description: '랭크 점수' })
  lp: number;
  @ApiProperty({ description: '순방 수' })
  top4: number;
  @ApiProperty({ description: '게임 수' })
  games: number;
}
export class RankingListResponseDTO {
  @ApiProperty({ description: '랭킹 업데이트 시간. timestamp milliseconds' })
  rankingUpdatedTs: number;

  @ApiProperty({ description: '랭킹 목록', type: [RankingListItemDTO] })
  list: RankingListItemDTO[];
}
export class RankingListQueryDTO {
  @ApiProperty({ description: '몇번째 데이터부터 받을건지. 시작값=0' })
  @IsNumber()
  from: number;
  @ApiProperty({ description: '최대 몇개의 데이터를 받을건지' })
  @IsNumber()
  limit: number;
  @ApiProperty({
    description: '게임모드 종류. RANKED_TFT=랭겜, RANKED_TFT_DOUBLE_UP=더블업',
  })
  @IsEnum(ERiotQueueType)
  queue: ERiotQueueType;
  @ApiProperty({
    description:
      '티어. 전달하지 않으면 전체티어. IRON/BRONZE/SILVER/GOLD/PLATINUM/DIAMOND/MASTER/GRANDMASTER/CHALLENGER',
  })
  @IsOptional()
  @IsEnum(ERiotTier)
  tier?: ERiotTier;
  // @ApiProperty({description: '세부티어'})
  // division?: ERiotLeagueDivision
}
