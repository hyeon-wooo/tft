import { ApiProperty } from '@nestjs/swagger';
import { ERiotLeagueDivision, ERiotQueueType, ERiotTier } from '../riot.enum';

export class RiotLeagueEntryDTO {
  @ApiProperty({
    description: '암호화된 puuid',
  })
  puuid: string;

  @ApiProperty({
    description: '리그ID',
  })
  leagueId: string;

  @ApiProperty({
    description: '대전 종류',
  })
  queueType: ERiotQueueType;

  @ApiProperty({
    description: '티어 종류',
  })
  tier: ERiotTier;

  @ApiProperty({
    description: '티어 세부랭크',
  })
  rank: ERiotLeagueDivision;

  @ApiProperty({
    description: 'LP',
  })
  leaguePoints: number;

  @ApiProperty({
    description: '순방 수',
  })
  wins: number;

  @ApiProperty({
    description: '역방 수',
  })
  losses: number;

  @ApiProperty({
    description: '오랫동안 랭크 플레이를 꾸준히 한 유저인지 여부',
  })
  veteran: boolean;
  @ApiProperty({
    description:
      '일정 기간 이상 랭크 게임을 하지 않아 비활성화된 상태인지 여부',
  })
  inactive: boolean;
  @ApiProperty({
    description: '최근 랭크에 진입한 신규 유저인지 여부',
  })
  freshBlood: boolean;
  @ApiProperty({
    description: '최근 랭크 경기에서 연승 중인지 여부 (보통 3연승 이상)',
  })
  hotStreak: boolean;
}

/** 그마챌 랭킹 조회 시의 응답데이터.
 * 게임수: wins + losses
 * top4 %: wins / (wins + losses)
 *
 */
export class RiotLeagueItemDTO {
  summonerId: string;
  puuid: string;
  leaguePoints: number;
  rank: string;
  wins: number;
  losses: number;
  veteran: boolean;
  inactive: boolean;
  freshBlood: boolean;
  hotStreak: boolean;
}

/** 미니 시리즈 정보 */
export class RiotMiniSeriesDTO {
  losses: number;
  progress: string;
  target: number;
  wins: number;
}
