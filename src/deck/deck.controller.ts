import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { DeckService } from './deck.service';
import { VersionService } from 'src/version/version.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { sendFailRes, sendSuccessRes } from 'src/common/generateResponse';
import {
  DeckCreateBodyDTO,
  DeckDetailDTO,
  DeckDetailResponseDTO,
  DeckListItemDTO,
  DeckListItemStatDTO,
  DeckListQueryDTO,
} from './dto/deck.dto';
import { ApiCommonResponse } from 'src/common/common.dto';
import { ChampService } from 'src/champ/champ.service';
import { TraitService } from 'src/trait/trait.service';
import { SeasonService } from 'src/season/season.service';
import {
  ERiotQueueType,
  ERiotTier,
  RiotTierPriority,
} from 'src/riot/riot.enum';
import { convertToDeckListItem } from './dto/converter';
import { getDeckGradeByPlacementSum } from 'src/lib/util/deck.util';
import { EDeckSortField } from './deck.enum';
import { Deck } from './deck.schema';
import { FilterQuery, Types } from 'mongoose';
import { AugmentService } from 'src/augment/augment.service';
import { convertToAugmentDTO } from 'src/augment/dto/converter';

@Controller('deck')
@ApiTags('deck; 덱')
export class DeckController {
  constructor(
    private service: DeckService,
    private versionService: VersionService,
    private champService: ChampService,
    private traitService: TraitService,
    private augmentService: AugmentService,
  ) {}

  @Get('/')
  @ApiOperation({ summary: '덱 목록 조회' })
  async getList(@Query() query: DeckListQueryDTO) {
    // 필터 및 정렬 적용
    const priority = RiotTierPriority[query.tier ?? ERiotTier.DIAMOND];

    const filter: FilterQuery<Deck> = {
      // priority 이상의 stat 요소가 존재하는 deck만 조회
      stats: {
        $elemMatch: { tierPriority: { $gte: priority } },
      },
      queueType: query.queue ?? ERiotQueueType.TFT,
      // 시스템에 active된 최신 2개의 버전만 조회 (나머지는 철지난 메타라고 여김)
      active: true,
      name: { $ne: null },
    };

    if (query.active) filter.active = query.active === 'y';
    if (query.versionActive) {
      const gameVersions = await this.versionService.getActiveGameVersions();
      filter.gameVersion =
        query.versionActive === 'y'
          ? { $in: gameVersions.slice(0, 2) }
          : { $nin: gameVersions.slice(0, 2) };
    }

    // 챔피언 이름 검색
    if (query.championName) {
      let championIdFilter: string[] = [];
      const champ = await this.champService.findMany({
        filter: {
          name: { $regex: query.championName, $options: 'i' },
        },
      });
      championIdFilter = champ.map((c) => c._id);

      filter.allChampionIds = { $in: championIdFilter };
    }

    // 조회된 deck 목록
    const list = await this.service.findMany({
      filter,
      exclude: ['__v', 'allItemRiotIds', 'coreChampions', 'info'],
    });

    // dto로 먼저 변환해서 stat, grade 계산. (이 과정에서 priority 이상 티어인 통계만 합해서 stat이 구해짐)
    const dtoList: DeckListItemDTO[] = list.map((deck) => {
      return convertToDeckListItem(deck, { tierPriority: priority });
    });

    // 정렬 및 필터
    const sortDirection = query.sortDirection ?? 'desc';
    let sortField: keyof DeckListItemStatDTO = 'top4Rate';
    if (query.sort === EDeckSortField.TOP1) sortField = 'top1Rate';
    if (query.sort === EDeckSortField.PICK) sortField = 'pickRate';
    if (query.sort === EDeckSortField.PLACEMENT) sortField = 'placementAvg';

    const responseList = dtoList
      .filter((dto) => {
        if (query.grade && dto.grade !== query.grade) {
          console.log('#1', query.grade);
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortDirection === 'desc') {
          return (
            b.stat[sortField] - a.stat[sortField] ||
            b.stat.placementAvg - a.stat.placementAvg
          );
        } else {
          return (
            a.stat[sortField] - b.stat[sortField] ||
            a.stat.placementAvg - b.stat.placementAvg
          );
        }
      });

    return sendSuccessRes({
      list: responseList.slice(0, Number(query.limit) || responseList.length),
    });
  }

  @Get('/:id')
  @ApiOperation({ summary: '덱 상세 조회' })
  @ApiCommonResponse('GET', DeckDetailResponseDTO)
  async getDetail(@Param('id') id: string) {
    const deck = await this.service.findOne({
      filter: { _id: new Types.ObjectId(id) },
      exclude: [
        '__v',
        'allItemRiotIds',
        'allChampionIds',
        'showingInfo',
        'stats',
      ],
    });

    if (!deck) return sendFailRes('존재하지 않는 덱입니다.');

    const augments = await this.augmentService.findMany({
      filter: {
        gameVersion: deck.gameVersion,
        riotId: { $in: deck.augmentIds },
      },
    });

    const detailDTO: DeckDetailDTO = {
      _id: deck._id.toString(),
      name: deck.name ?? '미지의 덱',
      queueType: deck.queueType,
      gameVersion: deck.gameVersion,
      teamCode: deck.teamCode,
      info: deck.info,
      levelUpRounds: deck.levelUpRounds,
      coreChampions: deck.coreChampions,
      augments: augments.map(convertToAugmentDTO),
    };

    return sendSuccessRes({ deck: detailDTO });
  }

  @Post('/')
  @ApiOperation({ summary: '덱 추가' })
  @ApiCommonResponse('POST', Boolean)
  async createDeck(@Body() body: DeckCreateBodyDTO) {
    const lastSeason =
      (await this.versionService.getLastVersions(1))[0]?.season ?? 14;
    const { augmentIds, levelUpRounds, coreChampions, stats } = body;

    let gameVersion = body.gameVersion;
    if (!gameVersion)
      gameVersion = await this.versionService.getLastGameVersion();

    const traits = await this.traitService.findMany({
      filter: {
        gameVersion,
      },
    });

    const info = body.info.map((inf) => {
      const traitCount = inf.champions.reduce<Record<string, number>>(
        (acc, cur) => {
          const trait = traits.find((t) =>
            t.championIds.includes(cur.championId),
          );
          if (!trait) return acc;

          if (!acc[trait.riotId]) acc[trait.riotId] = 0;
          acc[trait.riotId] += 1;

          return acc;
        },
        {},
      );

      const infoTraits = Object.entries(traitCount).map(([traitId, count]) => ({
        traitId,
        count,
      }));

      return {
        ...inf,
        traits: infoTraits,
      };
    });

    const showingInfo = info
      .sort((a, b) => b.level - a.level)
      .filter((i) => i.level < 10)[0];

    const { championIdMap, itemIdMap } = info.reduce(
      (acc, cur) => {
        cur.champions.forEach((c) => {
          acc.championIdMap.add(c.championId);
          c.itemIds.forEach((i) => {
            acc.itemIdMap.add(i);
          });
        });

        return acc;
      },
      {
        championIdMap: new Set<string>(),
        itemIdMap: new Set<string>(),
      },
    );

    const allChampionIds = Array.from(championIdMap);
    const allItemRiotIds = Array.from(itemIdMap);

    // teamcode 계산
    const showingChampions = await this.champService.findMany({
      filter: {
        _id: { $in: showingInfo.champions.map((c) => c.championId) },
      },
    });

    const teamCodeChampionPart = showingChampions
      .sort((a, b) => a.tier - b.tier)
      .map((c) => c.code)
      .join('')
      .padEnd(3 * 10, '0');
    const teamCode = `02${teamCodeChampionPart}TFTSet${lastSeason}`;

    await this.service.create({
      name: body.name,
      info,
      showingInfo,
      levelUpRounds,
      augmentIds,
      coreChampions,

      allChampionIds,
      allItemRiotIds,
      stats: stats.map((s) => ({
        ...s,
        tierPriority: RiotTierPriority[s.tier],
      })),
      gameVersion,
      teamCode,
    });

    return sendSuccessRes(true);
  }
}
