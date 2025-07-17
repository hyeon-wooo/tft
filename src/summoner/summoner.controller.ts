import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { SummonerService } from './summoner.service';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { sendSuccessRes } from 'src/common/generateResponse';
import { ApiCommonResponse } from 'src/common/common.dto';
import { SummonerDetailResponseDTO } from './dto/summoner.dto';
import { convertToSummonerDetailDTO } from './dto/converter';
import { SettingService } from 'src/setting/setting.service';

@Controller('summoner')
@ApiTags('summoner; 소환사')
export class SummonerController {
  constructor(
    private readonly service: SummonerService,
    private settingService: SettingService,
  ) {}

  @Get('/detail/:name/:tag')
  @ApiOperation({ summary: '유저 상세정보 조회', description: '아직 구현중' })
  @ApiParam({ name: 'name', description: '유저 닉네임' })
  @ApiParam({ name: 'tag', description: '유저 태그 (예: KR1)' })
  @ApiCommonResponse('GET', SummonerDetailResponseDTO)
  async getSummonerDetail(
    @Param('name') name: string,
    @Param('tag') tag: string,
  ) {
    const setting = await this.settingService.getSetting();
    const season = setting.currentSeason;

    const found = await this.service.getSummonerDetail(name, tag);
    if (!found) return sendSuccessRes({ summoner: null });

    const summonerDetail = convertToSummonerDetailDTO(found, season);
    return sendSuccessRes({ summoner: summonerDetail });
  }

  @Post('/:id/refresh')
  @ApiParam({ name: 'id', description: '유저 id' })
  @ApiCommonResponse('POST', Boolean)
  @ApiOperation({
    summary: '유저 랭크 정보 및 전적 새로고침',
    description: '아직 구현중',
  })
  async refreshSummonerRank(@Param('id') id: string) {
    this.service.refreshRankByPuuid(id);

    return sendSuccessRes(true);
  }
}
