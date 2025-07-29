import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { VersionService } from './version.service';
import {
  VersionActivateBodyDTO,
  VersionCreateBodyDTO,
  VersionDetailResponseDTO,
  VersionListQueryDTO,
  VersionListResponseDTO,
  VersionUpdateBodyDTO,
} from './dto/version.dto';
import { sendSuccessRes } from 'src/common/generateResponse';
import { ApiCommonResponse } from 'src/common/common.dto';
import { FilterQuery } from 'mongoose';
import { PatchVersion } from './version.schema';

@Controller('version')
@ApiTags('version; TFT게임버전')
export class VersionController {
  constructor(private service: VersionService) {}

  @Get('/')
  @ApiOperation({ summary: '버전 목록 조회' })
  @ApiCommonResponse('GET', VersionListResponseDTO)
  async getList(@Query() query: VersionListQueryDTO) {
    const filter: FilterQuery<PatchVersion> = {};
    if (query.active === 'y') filter.active = true;
    else if (query.active === 'n') filter.active = false;
    const list = await this.service.getList(filter);

    return sendSuccessRes({ list });
  }

  @Get('/:id')
  @ApiOperation({ summary: '버전 상세조회' })
  @ApiCommonResponse('GET', VersionDetailResponseDTO)
  async getDetail(@Param('id') id: string) {
    const found = await this.service.getDetail(id);

    return sendSuccessRes({
      version: found,
    });
  }

  @Post('/')
  @ApiOperation({ summary: '버전 추가' })
  async createVersion(@Body() body: VersionCreateBodyDTO) {
    const { releaseDate, ...rest } = body;

    const lastVersion = (await this.service.getLastVersions(1))[0];
    let gameVersion = lastVersion?.gameVersion;
    if (gameVersion) gameVersion = this.service.getNextGameVersion(gameVersion);

    await this.service.create({
      ...rest,
      releaseTs: new Date(releaseDate).getTime(),
      gameVersion,
    });

    return sendSuccessRes(true);
  }

  @Post('/:id/activate')
  @ApiOperation({ summary: '버전 활성화' })
  @ApiParam({ name: 'id', description: '버전ID' })
  @ApiCommonResponse('POST', Boolean)
  async activate(
    @Param('id') id: string,
    @Body() body: VersionActivateBodyDTO,
  ) {
    await this.service.updateById(id, body);

    return sendSuccessRes(true);
  }

  @Put('/:id')
  @ApiOperation({ summary: '버전 수정' })
  async updateVersion(
    @Param('id') id: string,
    @Body() body: VersionUpdateBodyDTO,
  ) {
    await this.service.updateById(id, body);

    return sendSuccessRes(true);
  }
}
