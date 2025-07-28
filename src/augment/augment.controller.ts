import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AugmentService } from './augment.service';
import {
  AugmentColorUpdateDTO,
  AugmentDescriptionUpdateDTO,
  AugmentDTO,
  AugmentListQueryDTO,
  AugmentListResponseDTO,
  AugmentNameUpdateDTO,
} from './dto/augment.dto';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { convertToAugmentDTO } from './dto/converter';
import { EAugmentColor } from './augment.enum';
import { ConfigService } from '@nestjs/config';
import { ApiCommonResponse } from 'src/common/common.dto';
import { VersionService } from 'src/version/version.service';

@Controller('augment')
@ApiTags('augment; 증강체')
export class AugmentController {
  constructor(
    private readonly service: AugmentService,
    private readonly versionService: VersionService,
  ) {}

  @Get('/')
  @ApiOperation({ summary: '증강체 목록 조회' })
  @ApiCommonResponse('GET', AugmentListResponseDTO)
  async getAugments(@Query() query: AugmentListQueryDTO) {
    const lastGameVersion = await this.versionService.getLastGameVersion();
    const gameVersion = query.gameVersion ?? lastGameVersion;
    const found = await this.service.findMany({
      filter: {
        gameVersion,
      },
    });

    return sendSuccessRes({
      list: found.map(convertToAugmentDTO),
    });
  }

  @Get('/:id')
  @ApiOperation({ summary: '증강체 상세 조회' })
  @ApiCommonResponse('GET', AugmentDTO)
  async getAugment(@Param('id') id: string) {
    const found = await this.service.findOneById(id);

    if (!found) return sendFailRes('존재하지 않는 증강체입니다.');

    return sendSuccessRes(convertToAugmentDTO(found));
  }

  @Patch('/:id/name')
  @ApiOperation({ summary: '증강체 이름 변경' })
  @ApiCommonResponse('PUT', Boolean)
  async updateAugmentName(
    @Param('id') id: string,
    @Body() body: AugmentNameUpdateDTO,
  ) {
    await this.service.updateAugment(id, { name: body.name });

    return sendSuccessRes(true);
  }

  @Patch('/:id/description')
  @ApiOperation({ summary: '증강체 설명 변경' })
  @ApiCommonResponse('PUT', Boolean)
  async updateAugmentDescription(
    @Param('id') id: string,
    @Body() body: AugmentDescriptionUpdateDTO,
  ) {
    await this.service.updateAugment(id, { description: body.description });

    return sendSuccessRes(true);
  }

  @Patch('/:id/color')
  @ApiOperation({ summary: '증강체 색상 변경' })
  @ApiCommonResponse('PUT', Boolean)
  async updateAugmentColor(
    @Param('id') id: string,
    @Body() body: AugmentColorUpdateDTO,
  ) {
    await this.service.updateAugment(id, { color: body.color });

    return sendSuccessRes(true);
  }
}
