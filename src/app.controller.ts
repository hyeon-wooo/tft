import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOperation } from '@nestjs/swagger';
import { ApiCommonResponse } from './common/common.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // @Get('/when-fail')
  // @ApiOperation({summary: 'API 실패응답 포맷', description: '대부분의 api는 500이 아닌 이상 status=200으로 응답합니다. 클라이언트의 요청에 대한 실패응답 시의 응답데이터 포맷입니다.'})
  // @ApiCommonResponse('GET', ErrorResponseDTO)
  // getHello(): string {
  //   return this.appService.getHello();
  // }
}
