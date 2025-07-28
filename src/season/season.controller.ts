import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SeasonService } from './season.service';
import { ApiCommonResponse } from 'src/common/common.dto';
import {
  SeasonCreateBodyDTO,
  SeasonDTO,
  SeasonListResponseDTO,
  SeasonUpdateBodyDTO,
} from './dto/season.dto';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { Types } from 'mongoose';

@Controller('season')
@ApiTags('season; 시즌 (관리자 아니면 쓸 일 없어보임)')
export class SeasonController {
  constructor(private readonly service: SeasonService) {}

  @Get('/')
  @ApiOperation({ summary: '시즌 목록 조회' })
  @ApiCommonResponse('GET', SeasonListResponseDTO)
  async getList() {
    const list = await this.service.findMany({
      exclude: ['__v'],
      sort: { season: -1 },
    });
    return sendSuccessRes({ list });
  }

  @Post('/')
  @ApiOperation({ summary: '시즌 추가' })
  @ApiCommonResponse('POST', Boolean)
  async create(@Body() body: SeasonCreateBodyDTO) {
    const already = await this.service.findOne({
      filter: { season: body.season },
    });
    if (already) return sendFailRes('이미 등록된 시즌입니다.');

    await this.service.create(body);
    return sendSuccessRes(true);
  }

  @Put('/:id')
  @ApiOperation({ summary: '시즌 수정' })
  @ApiCommonResponse('PUT', Boolean)
  async update(@Param('id') id: string, @Body() body: SeasonUpdateBodyDTO) {
    const already = await this.service.findOne({
      filter: { season: body.season, _id: { $ne: new Types.ObjectId(id) } },
    });
    if (already) return sendFailRes('이미 등록된 시즌입니다.');

    await this.service.updateById(id, body);
    return sendSuccessRes(true);
  }
}
