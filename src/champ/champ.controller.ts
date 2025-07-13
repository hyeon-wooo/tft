import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ChampService } from './champ.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller('champ')
export class ChampController {
  constructor(private readonly service: ChampService) {}

  @Get('/:id')
  @ApiOperation({ summary: '챔피언 상세 정보 조회' })
  async getDetailById(@Param('id') id: string) {
    return this.service.getDetailById(id);
  }

  @Post('/:id/image')
  @ApiOperation({
    summary: '챔피언에 이미지 지정',
    description: '업로드한 이미지의 ID를 인자로 넘겨야함',
  })
  async connectImageToChamp(
    @Param('id') id: string,
    @Body() body: { imageId: string },
  ) {
    await this.service.connectImageToChamp(id, body.imageId);

    return {};
  }
}
