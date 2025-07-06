import { ApiProperty } from '@nestjs/swagger';
import { ERiotRankingTierTurbo } from './riot.enum';

export type TRiotTurboRankingItem = {
  /** puuid: 암호화된 채로 응답옴 */
  puuid: string; //	Player's encrypted puuid.
  /** 티어 */
  ratedTier: ERiotRankingTierTurbo;
  /** ??? */
  ratedRating: number;
  /** 승리 수 */
  wins: number; // First placement.
  /** ??? */
  previousUpdateLadderPosition: number;
};

/** 미니 시리즈 정보 */
class RiotMiniSeriesDTO {
  losses: number;
  progress: string;
  target: number;
  wins: number;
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

export class RiotSummonerDTO {
  @ApiProperty({
    description: '소환사ID (summoner id)',
  })
  id: string;

  @ApiProperty({
    description: '암호화된 puuid',
  })
  puuid: string;

  @ApiProperty({
    description: '아이콘 아이디',
  })
  profileIconId: number;

  @ApiProperty({
    description: '마지막 수정일시. 밀리초단위의 타임스탬프',
  })
  revisionDate: number;

  @ApiProperty({
    description: '레벨',
  })
  summonerLevel: number;
}
