import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ChampService } from './champ.service';
import {
  ApiBody,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { SettingService } from 'src/setting/setting.service';
import {
  ChampCodeDTO,
  ChampDetailDTO,
  ChampDetailResponseDTO,
  ChampListItemDTO,
  ChampListQueryDTO,
  ChampSkillBodyDTO,
  ChampStatDTO,
  ConnectImageToChampBodyDTO,
  ConnectRecommendItemsToChampBodyDTO,
  ConnectTraitsToChampBodyDTO,
} from './dto/champ.dto';
import {
  ActivateBodyDTO,
  ActivateResopnseDTO,
  ApiCommonResponse,
} from 'src/common/common.dto';
import { convertToChampDetail, convertToChampListItem } from './dto/converter';
import { VersionService } from 'src/version/version.service';
import { DeckService } from 'src/deck/deck.service';
import { convertToDeckListItem } from 'src/deck/dto/converter';
import { SeasonService } from 'src/season/season.service';

@Controller('champ')
@ApiTags('champ; 챔피언')
export class ChampController {
  constructor(
    private readonly service: ChampService,
    private readonly settingService: SettingService,
    private readonly versionService: VersionService,
    private readonly deckService: DeckService,
    private readonly seasonService: SeasonService,
  ) {}

  @Get('/')
  @ApiOperation({
    summary: '모든 챔피언 조회',
    description: '프론트 단에서 호출 시 active=y 필수로 전달.',
  })
  // @ApiExtraModels()
  @ApiCommonResponse('GET', ChampListItemDTO)
  async getAll(@Query() query: ChampListQueryDTO) {
    const lastSeason =
      (await this.versionService.getLastVersions())?.[0]?.season ?? 14;

    const season = query.season ?? lastSeason;
    const isRealChamp = !query.isRealChamp
      ? undefined
      : query.isRealChamp === 'y'
        ? true
        : false;
    const active = !query.active
      ? undefined
      : query.active === 'y'
        ? true
        : false;

    const all = await this.service.getAll({
      season,
      isRealChamp,
      active,
    });

    const list: ChampListItemDTO[] = all.map((c) =>
      convertToChampListItem(c, 'ko'),
    );
    return sendSuccessRes({ list });
  }

  @Get('/:id')
  @ApiOperation({ summary: '챔피언 상세 정보 조회' })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('GET', ChampDetailResponseDTO)
  async getDetailById(@Param('id') id: string) {
    const found = await this.service.getDetailById(id);
    if (!found) return sendFailRes('존재하지 않는 챔피언입니다.');

    const decks = await this.deckService.findMany({
      filter: {
        allChampionIds: id,
      },
    });

    return sendSuccessRes({
      champ: convertToChampDetail(found, {
        lang: 'ko',
        withRecommendItems: false,
      }),
      // TODO: 추천아이템은 따로 응답
      decks: decks
        .map((d) => convertToDeckListItem(d))
        .sort((a, b) => b.stat.placementAvg - a.stat.placementAvg),
    });
  }

  @Post('/:id/activate')
  @ApiOperation({ summary: '챔피언 활성화' })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('POST', ActivateResopnseDTO)
  async updateChampActive(
    @Param('id') id: string,
    @Body() body: ActivateBodyDTO,
  ) {
    await this.service.updateById(id, { active: body.active });

    return sendSuccessRes({ active: body.active });
  }

  @Put('/:id/image')
  @ApiOperation({
    summary: '챔피언에 이미지 지정',
    description: '업로드한 이미지의 ID를 인자로 넘겨야함',
  })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async connectImageToChamp(
    @Param('id') id: string,
    @Body() body: ConnectImageToChampBodyDTO,
  ) {
    await this.service.connectImageToChamp(id, body.imageId);

    return sendSuccessRes(true);
  }

  @Put('/:id/code')
  @ApiOperation({
    summary: '챔피언 코드번호 수정',
    description: '코드번호: 팀코드의 요소가 되는 챔피언별 고유코드.',
  })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async updateChampCode(@Param('id') id: string, @Body() body: ChampCodeDTO) {
    await this.service.updateById(id, { code: body.code });

    return sendSuccessRes(true);
  }

  @Put('/:id/stat')
  @ApiOperation({
    summary: '챔피언 능력치 수정',
  })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async updateChampStat(@Param('id') id: string, @Body() body: ChampStatDTO) {
    await this.service.updateById(id, { stat: body });

    return sendSuccessRes(true);
  }

  @Put('/:id/skill')
  @ApiOperation({
    summary: '챔피언 스킬 수정',
  })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async updateChampSkill(
    @Param('id') id: string,
    @Body() body: ChampSkillBodyDTO,
  ) {
    const skill = {
      ...body,
      nameKo: body.name,
      image: body.imageId,
    };
    await this.service.updateById(id, { skill });

    return sendSuccessRes(true);
  }

  @Put('/:id/traits')
  @ApiOperation({
    summary: '챔피언에 특성(시너지) 지정',
  })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async connectTraitsToChamp(
    @Param('id') id: string,
    @Body() body: ConnectTraitsToChampBodyDTO,
  ) {
    await this.service.connectTraitsToChamp(id, body.traitIds);

    return sendSuccessRes(true);
  }

  @Put('/:id/recommend-items')
  @ApiOperation({
    summary: '챔피언에 추천 아이템 빌드 지정',
  })
  @ApiParam({ name: 'id', description: '챔피언 ID (_id)' })
  @ApiCommonResponse('PUT', Boolean)
  async connectRecommendItemsToChamp(
    @Param('id') id: string,
    @Body() body: ConnectRecommendItemsToChampBodyDTO,
  ) {
    await this.service.connectRecommendItemsToChamp(id, body.recommendItems);

    return sendSuccessRes(true);
  }
}
