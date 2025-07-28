import { Body, Controller, Get, Param, Put, Query } from '@nestjs/common';
import { TraitService } from './trait.service';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import {
  TraitListQueryDTO,
  TraitListResponseDTO,
  TraitUpdateChampionBodyDTO,
  TraitUpdateDescriptionsBodyDTO,
  TraitUpdateEffectsBodyDTO,
} from './dto/trait.dto';
import { ApiCommonResponse } from 'src/common/common.dto';
import { convertToTraitDTO } from './dto/converter';
import { sendSuccessRes } from 'src/common/generateResponse';

@Controller('trait')
@ApiTags('trait; 특성')
export class TraitController {
  constructor(private readonly service: TraitService) {}

  @Get('/')
  @ApiOperation({ summary: '특성 목록 조회' })
  @ApiCommonResponse('GET', TraitListResponseDTO)
  async getList(@Query() query: TraitListQueryDTO) {
    const gameVersion =
      query.gameVersion ?? (await this.service.getLastActiveVersion());
    const traits = await this.service.findMany({
      filter: { gameVersion },
      exclude: ['__v', 'ts'],
    });
    return sendSuccessRes({
      list: traits.map(convertToTraitDTO),
    });
  }

  @Put('/:id/champion')
  @ApiOperation({ summary: '특성 챔피언 지정' })
  @ApiParam({ name: 'id', description: '특성 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async updateChampion(
    @Param('id') id: string,
    @Body() body: TraitUpdateChampionBodyDTO,
  ) {
    await this.service.updateById(id, { championIds: body.championIds });
    return sendSuccessRes(true);
  }

  @Put('/:id/effects')
  @ApiOperation({ summary: '특성 효과 지정' })
  @ApiParam({ name: 'id', description: '특성 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async updateEffects(
    @Param('id') id: string,
    @Body() body: TraitUpdateEffectsBodyDTO,
  ) {
    await this.service.updateById(id, { effects: body.effects });
    return sendSuccessRes(true);
  }

  @Put('/:id/descriptions')
  @ApiOperation({ summary: '특성 설명 지정' })
  @ApiParam({ name: 'id', description: '특성 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async updateDescriptions(
    @Param('id') id: string,
    @Body() body: TraitUpdateDescriptionsBodyDTO,
  ) {
    await this.service.updateById(id, { descriptions: body.descriptions });
    return sendSuccessRes(true);
  }
}
