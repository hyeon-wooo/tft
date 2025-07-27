import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ItemService } from './item.service';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import {
  ActivateBodyDTO,
  ActivateResopnseDTO,
  ApiCommonResponse,
} from 'src/common/common.dto';
import {
  ItemDTO,
  ItemListQueryDTO,
  ItemListResponseDTO,
  UpdateItemDescriptionsBodyDTO,
  UpdateItemEffectsBodyDTO,
  UpdateItemNeedItemsBodyDTO,
} from './dto/item.dto';
import { convertToItemDTO } from './dto/conveter';
import { SettingService } from 'src/setting/setting.service';

@Controller('item')
@ApiTags('item; 아이템')
export class ItemController {
  constructor(
    private readonly service: ItemService,
    private readonly settingService: SettingService,
  ) {}

  @Get('/')
  @ApiOperation({
    summary: '모든 아이템 조회',
    description:
      '프론트 단에서 호출 시 active=y 필수로 전달. 모든 아이템이 최근시즌에 속하지는 않으므로 season은 가급적 전달하지 말 것.',
  })
  @ApiCommonResponse('GET', ItemListResponseDTO)
  async getList(@Query() query: ItemListQueryDTO) {
    const season = query.season;
    const active = !query.active
      ? undefined
      : query.active === 'y'
        ? true
        : false;

    const all = await this.service.getAll({
      season,
      active,
    });
    return sendSuccessRes({ list: all.map(convertToItemDTO) });
  }

  @Get('/:id')
  @ApiOperation({ summary: '아이템 상세 정보 조회' })
  @ApiCommonResponse('GET', ItemDTO)
  async getDetailById(@Param('id') id: string) {
    const item = await this.service.getDetailById(id);
    if (!item) return sendFailRes('존재하지 않는 아이템입니다.');

    return sendSuccessRes({ item: convertToItemDTO(item) });
  }

  @Post('/:id/activate')
  @ApiOperation({ summary: '아이템 활성화' })
  @ApiCommonResponse('POST', ActivateResopnseDTO)
  async updateItemActive(
    @Param('id') id: string,
    @Body() body: ActivateBodyDTO,
  ) {
    await this.service.updateById(id, { active: body.active });

    return sendSuccessRes({ active: body.active });
  }

  @Put('/:id/descriptions')
  @ApiOperation({ summary: '설명 지정' })
  @ApiCommonResponse('PUT', Boolean)
  async updateItemDescriptions(
    @Param('id') id: string,
    @Body() body: UpdateItemDescriptionsBodyDTO,
  ) {
    await this.service.updateById(id, { descriptions: body.descriptions });

    return sendSuccessRes(true);
  }

  @Put('/:id/effects')
  @ApiOperation({ summary: '효과 지정' })
  @ApiCommonResponse('PUT', Boolean)
  async updateItemEffects(
    @Param('id') id: string,
    @Body() body: UpdateItemEffectsBodyDTO,
  ) {
    await this.service.updateById(id, { effects: body.effects });

    return sendSuccessRes(true);
  }

  @Put('/:id/subitem')
  @ApiOperation({ summary: '하위아이템 지정' })
  async updateItemNeedItems(
    @Param('id') id: string,
    @Body() body: UpdateItemNeedItemsBodyDTO,
  ) {
    const res = await this.service.updateById(id, {
      subItemRiotIds: body.riotIds,
    });

    return sendSuccessRes(true);
  }
}
