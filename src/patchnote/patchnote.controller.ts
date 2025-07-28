import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { PatchnoteService } from './patchnote.service';
import { VersionService } from 'src/version/version.service';
import {
  PatchNoteCreateBodyDTO,
  PatchNoteDetailResponseDTO,
  PatchNoteDTO,
  PatchNoteListQueryDTO,
  PatchNoteListResponseDTO,
  PatchNoteUpdateBodyDTO,
} from './dto/patchnote.dto';
import { PatchNote } from './patchnote.schema';
import { FilterQuery, Types } from 'mongoose';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ActivateBodyDTO,
  ActivateResopnseDTO,
  ApiCommonResponse,
} from 'src/common/common.dto';
import { SeasonService } from 'src/season/season.service';

@Controller('patchnote')
@ApiTags('patchnote; 패치노트')
export class PatchnoteController {
  constructor(
    private readonly service: PatchnoteService,
    private readonly versionService: VersionService,
    private readonly seasonService: SeasonService,
  ) {}

  @Get('/')
  @ApiOperation({ summary: '패치노트 목록 조회' })
  @ApiCommonResponse('GET', PatchNoteListResponseDTO)
  async getList(@Query() query: PatchNoteListQueryDTO) {
    const { active } = query;
    const filter: FilterQuery<PatchNote> = {};
    if (active) filter.active = active === 'y';

    const list = await this.service.findMany({
      filter,
      exclude: [
        '__v',
        'systemPatches',
        'championPatches',
        'itemPatches',
        'traitPatches',
        'augmentPatches',
      ],
      sort: { season: -1, version: -1 },
    });

    const allSeasons = await this.seasonService.getAllSeasonNames();

    const result = list.reduce<
      {
        seasonName: string;
        season: number;
        patches: { version: string; releaseTs: number }[];
      }[]
    >(
      (acc, cur) => {
        const idx = allSeasons.findIndex((item) => item.season === cur.season);
        if (idx === -1) return acc;

        if (!acc[idx].patches) acc[idx].patches = [];
        acc[idx].patches.push({
          version: cur.version,
          releaseTs: cur.releaseTs,
        });
        return acc;
      },
      allSeasons.map((item) => ({
        seasonName: item.name,
        season: item.season,
        patches: [],
      })),
    );

    return sendSuccessRes({
      list: result.filter((item) => item.patches.length > 0),
    });
  }

  @Get('/:id')
  @ApiOperation({ summary: '패치노트 상세 조회' })
  @ApiCommonResponse('GET', PatchNoteDetailResponseDTO)
  async getDetail(@Param('id') id: string) {
    const found = await this.service.findOne({ filter: { _id: id } });
    return sendSuccessRes({ patchnote: found });
  }

  @Post('/')
  @ApiOperation({ summary: '패치노트 생성' })
  @ApiCommonResponse('POST', Boolean)
  async create(@Body() body: PatchNoteCreateBodyDTO) {
    const already = await this.service.findOne({
      filter: { version: body.version, season: body.season },
    });
    if (already) return sendFailRes('해당 버전의 패치노트가 이미 존재합니다.');

    const { releaseDate, ...rest } = body;

    const created = await this.service.create({
      ...rest,
      releaseTs: new Date(`${releaseDate} 00:00:00`).getTime(),
    });
    return sendSuccessRes(true);
  }

  @Post('/:id/activate')
  @ApiOperation({ summary: '패치노트 활성화' })
  @ApiCommonResponse('POST', ActivateResopnseDTO)
  async activate(@Param('id') id: string, @Body() body: ActivateBodyDTO) {
    await this.service.updateById(id, { active: body.active });
    return sendSuccessRes({ active: body.active });
  }

  @Put('/:id')
  @ApiOperation({ summary: '패치노트 수정' })
  @ApiCommonResponse('PUT', Boolean)
  async update(@Param('id') id: string, @Body() body: PatchNoteUpdateBodyDTO) {
    const already = await this.service.findOne({
      filter: {
        version: body.version,
        season: body.season,
        _id: { $ne: new Types.ObjectId(id) },
      },
    });
    if (already) return sendFailRes('해당 버전의 패치노트가 이미 존재합니다.');

    const { releaseDate, ...rest } = body;

    await this.service.updateById(id, {
      ...rest,
      releaseTs: new Date(`${releaseDate} 00:00:00`).getTime(),
    });
    return sendSuccessRes(true);
  }
}
