import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ItemService } from './item.service';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { ApiCommonResponse } from 'src/common/common.dto';
import {
  ItemDTO,
  UpdateItemDescriptionsBodyDTO,
  UpdateItemEffectsBodyDTO,
  UpdateItemNeedItemsBodyDTO,
} from './dto/item.dto';
import { convertToItemDTO } from './dto/conveter';

@Controller('item')
@ApiTags('item; 아이템')
export class ItemController {
  constructor(private readonly service: ItemService) {}

  @Get('/:id')
  @ApiOperation({ summary: '아이템 상세 정보 조회' })
  @ApiCommonResponse('GET', ItemDTO)
  async getDetailById(@Param('id') id: string) {
    const item = await this.service.getDetailById(id);
    if (!item) return sendFailRes('존재하지 않는 아이템입니다.');

    return sendSuccessRes({ item: convertToItemDTO(item) });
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

  @Put('/:id/need-items')
  @ApiOperation({ summary: '하위아이템 지정' })
  async updateItemNeedItems(
    @Param('id') id: string,
    @Body() body: UpdateItemNeedItemsBodyDTO,
  ) {
    const res = await this.service.updateNeedItems(id, body.itemIds);

    return sendSuccessRes(true);
  }
}
