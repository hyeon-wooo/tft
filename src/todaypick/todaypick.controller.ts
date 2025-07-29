import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { TodaypickService } from './todaypick.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ActivateBodyDTO,
  ActivateResopnseDTO,
  ApiCommonResponse,
} from 'src/common/common.dto';
import {
  TodayPickCreateBodyDTO,
  TodayPickDetailResponseDTO,
  TodayPickListQueryDTO,
  TodayPickListResponseDTO,
  TodayPickUpdateBodyDTO,
} from './dto/todaypick.dto';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import { DeckService } from 'src/deck/deck.service';
import { FilterQuery, Types } from 'mongoose';
import { TodayPick } from './todaypick.schema';
import { DeckSummaryDTO } from 'src/deck/dto/deck.dto';

@Controller('todaypick')
@ApiTags('todaypick; 투데이 픽')
export class TodaypickController {
  constructor(
    private service: TodaypickService,
    private deckService: DeckService,
  ) {}

  @Get('/')
  @ApiOperation({ summary: '투데이 픽 목록 조회' })
  @ApiCommonResponse('GET', TodayPickListResponseDTO)
  async getList(@Query() query: TodayPickListQueryDTO) {
    const { active } = query;

    const filter: FilterQuery<TodayPick> = {};
    if (active) filter.active = active === 'y';

    const listQuery = this.service.findManyQuery({
      filter,
      sort: {
        sequence: 1,
      },
    });
    const list = await listQuery.populate('image').lean();

    if (!active) return sendSuccessRes({ list });

    const deckIds = list.map((item) => item.deckId);
    const decks = await this.deckService.findMany({
      filter: {
        _id: { $in: deckIds },
      },
      exclude: [
        'allChampionIds',
        'allItemRiotIds',
        'stats',
        'augmentIds',
        'coreChampions',
        'levelUpRounds',
        'info',
        'gameVersion',
        'teamCode',
        'name',
        'active',
        'showingInfo',
      ],
    });
    const activeDeckIds = decks
      .filter((deck) => deck.active)
      .map((deck) => deck._id.toString());
    const activeTodayPicks = list.filter((item) =>
      activeDeckIds.includes(item.deckId.toString()),
    );

    return sendSuccessRes({
      list: activeTodayPicks,
    });
  }

  @Get('/:id')
  @ApiOperation({
    summary:
      '투데이 픽 상세 조회 (관리자 전용. 프론트에서는 덱 상세로 넘기면 됨.)',
  })
  @ApiCommonResponse('GET', TodayPickDetailResponseDTO)
  async getDetail(@Param('id') id: string) {
    const findQuery = this.service.findManyQuery({
      filter: {
        _id: new Types.ObjectId(id),
      },
    });
    const todayPick = (await findQuery.populate('image').lean())[0];

    if (!todayPick) return sendFailRes('존재하지 않는 투데이 픽입니다.');

    const deck = await this.deckService.findOne({
      filter: {
        _id: todayPick.deckId,
      },
    });

    return sendSuccessRes({
      todayPick,
      deck: deck
        ? {
            _id: deck._id.toString(),
            name: deck.name ?? '이름미정',
            gameVersion: deck.gameVersion,
          }
        : null,
    });
  }

  @Post('/')
  @ApiOperation({ summary: '투데이 픽 생성' })
  @ApiCommonResponse('POST', Boolean)
  async create(@Body() body: TodayPickCreateBodyDTO) {
    const { deckId, sequence, imageId } = body;

    const todayPick = await this.service.create({
      deckId: new Types.ObjectId(deckId),
      sequence,
    });

    await this.service.connectImage(todayPick._id, imageId);

    return sendSuccessRes(true);
  }

  @Post('/:id/activate')
  @ApiOperation({ summary: '투데이 픽 활성화' })
  @ApiCommonResponse('POST', ActivateResopnseDTO)
  async activate(@Param('id') id: string, @Body() body: ActivateBodyDTO) {
    await this.service.updateById(id, { active: body.active });

    return sendSuccessRes({ active: body.active });
  }

  @Put('/:id')
  @ApiOperation({ summary: '투데이 픽 수정' })
  @ApiCommonResponse('PUT', Boolean)
  async update(@Param('id') id: string, @Body() body: TodayPickUpdateBodyDTO) {
    const { deckId, sequence, imageId } = body;

    const found = await this.service.findOne({
      filter: {
        _id: new Types.ObjectId(id),
      },
    });
    if (!found) return sendFailRes('존재하지 않는 투데이 픽입니다.');

    const todayPick = await this.service.updateById(id, {
      deckId: new Types.ObjectId(deckId),
      sequence,
    });

    if (!found.image || found.image.toString() !== imageId)
      await this.service.connectImage(id, imageId);

    return sendSuccessRes(true);
  }
}
