import { Controller, Get, Query } from '@nestjs/common';
import { RankingService } from './ranking.service';
import { RankingListQueryDTO, RankingListResponseDTO } from './dto/ranking.dto';
import { sendSuccessRes } from 'src/common/generateResponse';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiCommonResponse } from 'src/common/common.dto';
import { SettingService } from 'src/setting/setting.service';

@Controller('ranking')
@ApiTags('ranking; 랭킹')
export class RankingController {
  constructor(
    private readonly service: RankingService,
    private readonly settingService: SettingService,
  ) {}

  @Get('/')
  @ApiOperation({ summary: '랭킹 목록 조회' })
  @ApiCommonResponse('GET', RankingListResponseDTO)
  async getRanking(@Query() query: RankingListQueryDTO) {
    const { from, limit, queue, tier } = query;
    const setting = await this.settingService.getSetting();
    const rankingUpdatedTs = setting.rankingUpdatedTs;

    const res = await this.service.getRankingsByQueue(from, limit, queue, tier);

    return sendSuccessRes({ list: res, rankingUpdatedTs });
  }
}
