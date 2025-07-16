import { ApiProperty } from '@nestjs/swagger';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotTier,
} from '../riot.enum';

/** 특정 유저의 랭크 정보.
 * 그마챌 아래의 '티어별' 랭킹 조회 또는 특정 유저의 랭크 정보 조회 시의 응답데이터.
 */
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
    description: '티어 (초고속모드 only)',
    nullable: true,
  })
  ratedTier: ERiotRankingTierTurbo | null;
  @ApiProperty({
    description: '랭크점수 (초고속모드 only)',
    nullable: true,
  })
  ratedRating: number | null;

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

/** 특정 리그의 순위정보. 그마챌 랭킹 조회 및 특정 리그의 랭킹 조회 시의 응답데이터. */
export class RiotLeagueListDTO {
  leagueId: string; // 리그ID
  entries: RiotLeagueItemDTO[]; // 리그 내 유저 목록
  tier: ERiotTier; // 티어
  name: string; // 리그 이름
  queue: ERiotQueueType; // 랭겜 or 더블업 only
}

/** 특정 리그에 속한 유저 정보
 * 게임수: wins + losses
 * top4 %: wins / (wins + losses)
 */
export class RiotLeagueItemDTO {
  summonerId: string; // 유저ID
  puuid: string; // 암호화된 puuid
  leaguePoints: number; // LP
  rank: ERiotLeagueDivision; // 그마챌은 무조건 I
  wins: number; // 순방 수
  losses: number; // 역방 수
  veteran: boolean; // 오랫동안 랭크 플레이를 꾸준히 한 유저인지 여부
  inactive: boolean; // 일정 기간 이상 랭크 게임을 하지 않아 비활성화된 상태인지 여부
  freshBlood: boolean; // 최근 랭크에 진입한 신규 유저인지 여부
  hotStreak: boolean; // 최근 랭크 게임에서 연승 중인지 여부 (보통 3연승 이상)
}

/** @deprecated 승격전 정보. 승격전 제도가 폐지되었으니 안씀. */
export class RiotMiniSeriesDTO {
  losses: number;
  progress: string;
  target: number;
  wins: number;
}

/** 초고속모드(TURBO)의 랭킹 정보 */
export class RiotTopRatedLadderEntryDTO {
  puuid: string; // 암호화된 puuid
  ratedTier: ERiotRankingTierTurbo; // 티어
  ratedRating: number; // 랭크점수. LP와 동일한 개념
  wins: number; // 순방 수
  previousUpdateLadderPosition: number; // 이전 갱신 기준 순위 (순위변동 파악용)
}
