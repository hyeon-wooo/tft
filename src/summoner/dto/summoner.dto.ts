import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import {
  ERiotLeagueDivision,
  ERiotPlatform,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotRegion,
  ERiotTier,
} from 'src/riot/riot.enum';
import { LeagueHistoryDTO } from '../league-history/league-history.dto';
import { IsNumber, IsOptional } from 'class-validator';

export class LeagueEntryDTO {
  @ApiProperty({ description: 'summoner._id (encrypted puuid)' })
  puuid: string;

  @ApiProperty({ enum: ERiotQueueType, description: '게임모드' })
  queueType: ERiotQueueType;

  @ApiProperty({ default: 0, description: '시즌' })
  season: number;

  @ApiProperty({ default: 0, description: '리그포인트' })
  lp: number;

  @ApiProperty({ default: 0, description: '순방 수' })
  top4: number;

  @ApiProperty({ default: 0, description: '1등 수' })
  top1: number;

  @ApiProperty({ default: 0, description: '게임 수' })
  games: number;

  @ApiProperty({
    enum: ERiotTier,
    nullable: true,
    description: '티어. 초고속모드는 null',
  })
  tier: ERiotTier | null;

  @ApiProperty({
    enum: ERiotLeagueDivision,
    nullable: true,
    description:
      '세부티어 (그마챌은 1로 고정하며, 프론트 단에서는 표시할 필요 없음. 초고속모드는 null)',
  })
  division: ERiotLeagueDivision | null;

  @ApiProperty({
    enum: ERiotRankingTierTurbo,
    nullable: true,
    description: '티어 (초고속모드)',
  })
  tierTurbo: ERiotRankingTierTurbo | null;
}
export class LeagueEntrySummaryDTO extends OmitType(LeagueEntryDTO, [
  'puuid',
  'season',
  'queueType',
]) {}

export class SummonerDTO {
  @ApiProperty({ description: 'encrypted puuid' })
  _id: string;
  @ApiProperty({ description: '소환사 이름' })
  name: string;
  @ApiProperty({ description: '소환사 태그' })
  tag: string;
  @ApiProperty({ description: '소환사 레벨' })
  level: number;
  @ApiProperty({ enum: ERiotPlatform, description: '플랫폼 (나라)' })
  platform: ERiotPlatform;
  @ApiProperty({ enum: ERiotRegion, description: '리전 (대륙)' })
  region: ERiotRegion;
  @ApiProperty({
    description:
      '프로필 아이콘 ID. ddragon url과 합쳐서 프로필 아이콘 조회 가능.',
  })
  profileIconId: number;
  @ApiProperty({
    description: '랭크 리그 정보',
    nullable: true,
    type: [LeagueEntryDTO],
  })
  rankLeagues: LeagueEntryDTO[] | null;
  @ApiProperty({
    description: '더블업 리그 정보',
    nullable: true,
    type: [LeagueEntryDTO],
  })
  doubleUpLeagues: LeagueEntryDTO[] | null;
  @ApiProperty({
    description: '터보 리그 정보',
    nullable: true,
    type: [LeagueEntryDTO],
  })
  turboLeagues: LeagueEntryDTO[] | null;
  // 소환사 정보 마지막 업데이트 시간 (timestamp)
  @ApiProperty({ description: '소환사 정보 마지막 업데이트 시간 (timestamp)' })
  updatedTs: number;
  @ApiProperty({ description: '전적갱신중인지 여부. ', default: false })
  updating: boolean;
}

export class SummonerDetailDTO extends OmitType(SummonerDTO, [
  'profileIconId',
  'rankLeagues',
  'doubleUpLeagues',
  'turboLeagues',
]) {
  @ApiProperty({ description: '프로필 아이콘 URL' })
  profileIconUrl: string;
  // @ApiProperty({
  //   description: '최근시즌 랭크 리그 정보',
  //   nullable: true,
  //   type: LeagueEntrySummaryDTO,
  // })
  // rankLeague: LeagueEntrySummaryDTO | null;
  @ApiProperty({
    description: '최근시즌 더블업 리그 정보',
    nullable: true,
    type: LeagueEntrySummaryDTO,
  })
  doubleUpLeague: LeagueEntrySummaryDTO | null;
  @ApiProperty({
    description: '최근시즌 초고속모드 리그 정보',
    nullable: true,
    type: LeagueEntrySummaryDTO,
  })
  turboLeague: LeagueEntrySummaryDTO | null;
}

class RecentStatsPlacementCountDTO {
  @ApiProperty({ description: '1등 수' })
  1: number;
  @ApiProperty({ description: '2등 수' })
  2: number;
  @ApiProperty({ description: '3등 수' })
  3: number;
  @ApiProperty({ description: '4등 수' })
  4: number;
  @ApiProperty({ description: '5등 수' })
  5: number;
  @ApiProperty({ description: '6등 수' })
  6: number;
  @ApiProperty({ description: '7등 수' })
  7: number;
  @ApiProperty({ description: '8등 수' })
  8: number;
}
class RecentStatsPlacementDTO {
  @ApiProperty({ description: '통계낸 게임 수' })
  games: number;
  @ApiProperty({ description: '1등 수', type: RecentStatsPlacementCountDTO })
  count: RecentStatsPlacementCountDTO;
}
class RecentStatsChampionDTO {
  @ApiProperty({ description: '챔피언ID' })
  id: string;
  @ApiProperty({ description: '게임 수' })
  games: number;
  @ApiProperty({
    description: '등수 합. 평균등수 = placementSum / placementStats.games',
  })
  placementSum: number;
}
class RecentStatsTraitDTO {
  @ApiProperty({ description: '시너지ID' })
  id: string;
  @ApiProperty({ description: '게임 수' })
  games: number;
  @ApiProperty({
    description: '등수 합. 평균등수 = placementSum / placementStats.games',
  })
  placementSum: number;
}
class RecentStatsDTO {
  @ApiProperty({ description: '등수 통계' })
  placementStats: RecentStatsPlacementDTO;
  @ApiProperty({
    description: '챔피언 통계. 게임수 내림차순 + 등수합 오름차순.',
    type: [RecentStatsChampionDTO],
  })
  championStats: RecentStatsChampionDTO[];
  @ApiProperty({
    description: '시너지 통계. 게임수 내림차순 + 등수합 오름차순.',
    type: [RecentStatsTraitDTO],
  })
  traitStats: RecentStatsTraitDTO[];
}
class TierGraphDTO {
  @ApiProperty({ description: '티어' })
  tier: ERiotTier;
  @ApiProperty({ description: '세부티어' })
  division: ERiotLeagueDivision;
  @ApiProperty({ description: '리그포인트' })
  lp: number;
  @ApiProperty({ description: '날짜 (YYYYMMDD)' })
  date: string;
}
export class SummonerDetailResponseDTO {
  @ApiProperty({
    description: '유저 상세정보. 없는 사용자일 경우 null',
    nullable: true,
    type: SummonerDetailDTO,
  })
  summoner: SummonerDetailDTO | null;

  @ApiProperty({
    description: '현재 랭겜 성적. 없는 사용자거나 랭겜 성적이 없는 경우 null',
    type: LeagueHistoryDTO,
    nullable: true,
  })
  leagueHistory: LeagueHistoryDTO | null;

  @ApiProperty({
    description: '최근게임 통계데이터. 없는 사용자일 경우 null',
    type: RecentStatsDTO,
    nullable: true,
  })
  recentStats: RecentStatsDTO | null;

  @ApiProperty({
    description: '티어그래프. 없는 사용자일 경우 null',
    type: [TierGraphDTO],
    nullable: true,
  })
  tierGraph: TierGraphDTO[] | null;
}

export class SummonerDetailQueryDTO {
  @ApiPropertyOptional({
    description: '시즌번호. 전달하지 않으면 현재 시스템상 최근 시즌으로 조회.',
  })
  @IsNumber()
  @IsOptional()
  season?: number;
  @ApiProperty({ description: '티어그래프에 표시할 최대 개수. 기본값=20' })
  @IsNumber()
  @IsOptional()
  tierGraphLimit?: number;
}
