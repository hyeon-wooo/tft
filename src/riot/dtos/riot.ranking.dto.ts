import { ERiotRankingTierTurbo } from '../riot.enum';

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
