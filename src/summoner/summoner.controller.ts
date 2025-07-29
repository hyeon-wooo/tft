import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { SummonerService } from './summoner.service';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { ApiCommonResponse } from 'src/common/common.dto';
import {
  SummonerDetailQueryDTO,
  SummonerDetailResponseDTO,
} from './dto/summoner.dto';
import { convertToSummonerDetailDTO } from './dto/converter';
import { SettingService } from 'src/setting/setting.service';
import { MatchService } from 'src/match/match.service';
import { LeagueHistoryService } from './league-history/league-history.service';
import { TierHistoryService } from './tier-history/tier-history.service';
import { ERiotQueueType } from 'src/riot/riot.enum';
import { SeasonService } from 'src/season/season.service';

@Controller('summoner')
@ApiTags('summoner; 소환사')
export class SummonerController {
  constructor(
    private readonly service: SummonerService,
    private settingService: SettingService,
    private matchService: MatchService,
    private tierHistoryService: TierHistoryService,
    private leagueHistoryService: LeagueHistoryService,
    private seasonService: SeasonService,
  ) {}

  // @Get('/')
  // @ApiOperation({ summary: '유저 목록 조회' })
  // @ApiCommonResponse('GET', SummonerDetailResponseDTO)
  // async getSummonerList() {
  //   const summoners = await this.service.getSummonerList();
  //   return sendSuccessRes({ summoners });
  // }

  @Get('/detail/:name/:tag')
  @ApiOperation({ summary: '유저 상세정보 조회' })
  @ApiParam({ name: 'name', description: '유저 닉네임' })
  @ApiParam({ name: 'tag', description: '유저 태그 (예: KR1)' })
  @ApiCommonResponse('GET', SummonerDetailResponseDTO)
  async getSummonerDetail(
    @Param('name') name: string,
    @Param('tag') tag: string,
    @Query() query: SummonerDetailQueryDTO,
  ) {
    let season: number;
    if (query.season) season = query.season;
    else season = await this.seasonService.getLastSeason();

    const found = await this.service.getSummonerDetail(name, tag);
    if (!found)
      return sendSuccessRes({
        summoner: null,
        leagueHistory: null,
        recentStats: null,
        tierGraph: null,
      });

    const summonerDetail = convertToSummonerDetailDTO(found, season);

    const tierRank = await this.leagueHistoryService.findOneByFilter({
      puuid: summonerDetail._id,
      season,
    });

    const tierDoubleUp = await this.tierHistoryService.findLastOne(
      summonerDetail._id,
      ERiotQueueType.DOUBLE,
      season,
    );

    const tierTurbo = await this.tierHistoryService.findLastOne(
      summonerDetail._id,
      ERiotQueueType.TURBO,
      season,
    );

    const tierGraph = await this.tierHistoryService.findTierGraphByPuuid(
      summonerDetail._id,
      season,
      query.tierGraphLimit || 20,
    );

    // 최근20게임 통계데이터
    const recentStats = await this.matchService.getRecentStats(
      summonerDetail._id,
      season,
      20,
    );

    return sendSuccessRes({
      summoner: summonerDetail,
      tierRank,
      tierDoubleUp,
      tierTurbo,
      recentStats,
      tierGraph,
    });
  }

  @Get('/:id/check/updating')
  @ApiParam({ name: 'id', description: 'summoner._id (encrypted puuid)' })
  @ApiCommonResponse('GET', Boolean)
  @ApiOperation({
    summary: '유저 랭크 정보 업데이트 중인지 확인',
  })
  async checkSummonerUpdating(@Param('id') id: string) {
    const found = await this.service.getSummonerUpdating(id);
    if (!found) return sendFailRes('존재하지 않는 유저입니다.');

    return sendSuccessRes({
      updating: found.updating,
      updatedTs: found.updatedTs,
    });
  }

  @Post('/:id/refresh')
  @ApiParam({ name: 'id', description: 'summoner._id (encrypted puuid)' })
  @ApiCommonResponse('POST', Boolean)
  @ApiOperation({
    summary: '유저 랭크 정보 및 전적 새로고침',
    description:
      '호출 후 해당 summoner의 updating 필드가 true로 변경되며, 완료 시 다시 false로 변경됨. 따라서 호출 후 GET /summoner/{id}/check/updating을 주기적으로 호출해서 갱신상태 확인하고, updating=false가 되면 전적목록 api를 호출하면 됨. (실제 전적갱신 작업이나 api는 미구현된 상태임을 참고)',
  })
  async refreshSummonerRank(@Param('id') id: string) {
    const summoner = await this.service.getSummonerById(id);
    if (!summoner) return sendFailRes('비정상적인 접근입니다.');

    const currentSeason = await this.seasonService.getLastSeason();

    this.service.updateById(id, { updating: true });

    this.service
      .refreshRankByPuuid(id)
      .then(() =>
        this.matchService.refreshMatchByPuuid(
          id,
          currentSeason,
          summoner.recentGameTs,
        ),
      )
      .then(async (res) => {
        const { lastMatchTs, top1, placementSum } = res;

        if (lastMatchTs)
          this.service.updateById(id, {
            recentGameTs: lastMatchTs,
          });

        const found = await this.leagueHistoryService.findOneByFilter({
          puuid: id,
          season: currentSeason,
        });

        if (!found) return;

        this.leagueHistoryService.upsert(id, currentSeason, {
          top1: found.top1 + top1,
          placementSum: found.placementSum + placementSum,
        });
      })
      .finally(() => {
        this.service.updateById(id, {
          updating: false,
          lastUpdatedTs: Date.now(),
        });
      });

    return sendSuccessRes(true);
  }
}
