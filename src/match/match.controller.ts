import { Controller, Get, Param, Query } from '@nestjs/common';
import { MatchService } from './match.service';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import {
  MatchDetailParticipantDTO,
  MatchDetailResponseDTO,
  MatchListItemDTO,
  MatchListQueryDTO,
  MatchListResponseDTO,
} from './dto/match.dto';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { MatchParticipantService } from './participant/match-participant.service';
import { convertToMatchDTO } from './dto/converter';
import { SummonerService } from 'src/summoner/summoner.service';
import { ApiCommonResponse } from 'src/common/common.dto';
import { ChampService } from 'src/champ/champ.service';
import { ItemService } from 'src/item/item.service';
import { TraitService } from 'src/trait/trait.service';
import { convertToTraitDTO } from 'src/trait/dto/converter';
import { convertToChampDetail } from 'src/champ/dto/converter';
import { convertToItemDTO } from 'src/item/dto/conveter';

@Controller('match')
@ApiTags('match; 전적')
export class MatchController {
  constructor(
    private readonly service: MatchService,
    private readonly participantService: MatchParticipantService,
    private champService: ChampService,
    private itemService: ItemService,
    private traitService: TraitService,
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

    const responseList: MatchListItemDTO[] = [];

    for (const match of matches) {
      const { gameLength, ts, ver, participants, queueType } = match;
      const me = participants.find((p) => p.puuid === puuid);
      if (!me) continue;

      const responseItem: MatchListItemDTO = {
        _id: match._id,
        gameLength,
        ts,
        queue: queueType,
        level: me.level,
        placement: me.placement,
        ...(await this.service.parseMatchDetailParticipant(
          me,
          ver,
          match.season,
        )),
      };

      responseList.push(responseItem);
    }

    resData.list = responseList;

    if (needTotalCount === 'y') {
      resData.totalCount = await this.participantService.count({
        puuid,
      });
    }

    return sendSuccessRes(resData);
  }

  @Get('/:id')
  @ApiOperation({ summary: '매치 상세 조회' })
  @ApiParam({ name: 'id', description: 'match id' })
  @ApiCommonResponse('GET', MatchDetailResponseDTO)
  async getMatchDetail(@Param('id') id: string) {
    const match = await this.service.getMatchById(id);
    if (!match) return sendFailRes('비정상적인 접근입니다.');

    const participants: MatchDetailParticipantDTO[] = [];

    for (const p of match.participants) {
      participants.push({
        level: p.level,
        placement: p.placement,
        deal: p.deal,
        lastRound: p.lastRound,
        gold: p.gold,
        name: p.name,
        tag: p.tag,
        tactician: p.tactician,
        ...(await this.service.parseMatchDetailParticipant(
          p,
          match.ver,
          match.season,
        )),
      });
    }

    const response = {
      _id: match._id,
      queue: match.queueType,
      ts: match.ts,
      gameLength: match.gameLength,
      season: match.season,
      participants,
    };

    return sendSuccessRes({
      match: response,
    });
  }
}
