import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  ERiotLeagueDivision,
  ERiotPlatform,
  ERiotQueueType,
  ERiotRankingTierTurbo,
  ERiotRegion,
  ERiotTier,
} from 'src/riot/riot.enum';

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
  @ApiProperty({
    description: '최근시즌 랭크 리그 정보',
    nullable: true,
    type: LeagueEntrySummaryDTO,
  })
  rankLeague: LeagueEntrySummaryDTO | null;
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
export class SummonerDetailResponseDTO {
  @ApiProperty({
    description: '유저 상세정보. 없는 사용자일 경우 null',
    nullable: true,
    type: SummonerDetailDTO,
  })
  summoner: SummonerDetailDTO | null;
}
