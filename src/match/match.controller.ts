import { Controller, Get, Param, Query } from '@nestjs/common';
import { MatchService } from './match.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MatchListQueryDTO, MatchListResponseDTO } from './dto/match.dto';
import { sendSuccessRes } from 'src/common/generateResponse';
import { MatchParticipantService } from './participant/match-participant.service';
import { convertToMatchDTO } from './dto/converter';
import { SummonerService } from 'src/summoner/summoner.service';
import { ApiCommonResponse } from 'src/common/common.dto';

@Controller('match')
@ApiTags('match; 전적')
export class MatchController {
  constructor(
    private readonly service: MatchService,
    private readonly participantService: MatchParticipantService,
  ) {}

  @Get('/by-puuid/:puuid')
  @ApiOperation({ summary: '소환사 전적 조회' })
  @ApiCommonResponse('GET', MatchListResponseDTO)
  async getMatchesByPuuid(
    @Param('puuid') puuid: string,
    @Query() query: MatchListQueryDTO,
  ) {
    const { from, limit, needTotalCount, queue } = query;

    const resData: MatchListResponseDTO = {
      list: [],
    };

    const matches = await this.participantService.findMatchesByPuuid(puuid, {
      from,
      limit,
      queue,
    });

    resData.list = matches.map(convertToMatchDTO);

    if (needTotalCount === 'y') {
      resData.totalCount = await this.participantService.count({
        puuid,
      });
    }

    return sendSuccessRes(resData);
  }
}
