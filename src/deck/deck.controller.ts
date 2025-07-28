import { Body, Controller, Get, Post } from '@nestjs/common';
import { DeckService } from './deck.service';
import { VersionService } from 'src/version/version.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { sendSuccessRes } from 'src/common/generateResponse';
import { DeckCreateBodyDTO } from './dto/deck.dto';
import { ApiCommonResponse } from 'src/common/common.dto';
import { ChampService } from 'src/champ/champ.service';
import { TraitService } from 'src/trait/trait.service';
import { SeasonService } from 'src/season/season.service';

@Controller('deck')
@ApiTags('deck; 덱')
export class DeckController {
  constructor(
    private service: DeckService,
    private versionService: VersionService,
    private champService: ChampService,
    private traitService: TraitService,
    private seasonService: SeasonService,
  ) {}

  @Get('/')
  @ApiOperation({ summary: '덱 목록 조회' })
  async getList() {
    const list = await this.service.findMany({});
    return sendSuccessRes({ list });
  }

  @Post('/')
  @ApiOperation({ summary: '덱 추가' })
  @ApiCommonResponse('POST', Boolean)
  async createDeck(@Body() body: DeckCreateBodyDTO) {
    const lastSeason =
      (await this.versionService.getLastVersion())?.season ?? 14;
    const { augmentIds, levelUpRounds, coreChampions, info, stats } = body;

    let gameVersion = body.gameVersion;
    if (!gameVersion)
      gameVersion = await this.versionService.getLastGameVersion();

    const traits = await this.traitService.findMany({
      filter: {
        gameVersion,
      },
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

    const traitCount = showingChampions.reduce<Record<string, number>>(
      (acc, cur) => {
        const trait = traits.find((t) => t.championIds.includes(cur._id));
        if (!trait) return acc;

        if (!acc[trait.riotId]) acc[trait.riotId] = 0;
        acc[trait.riotId] += 1;

        return acc;
      },
      {},
    );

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
      showingTraits: Object.entries(traitCount).map(([traitId, count]) => ({
        traitId,
        count,
      })),
      coreChampions,

      allChampionIds,
      allItemRiotIds,
      stats,
      gameVersion,
      teamCode,
    });

    return sendSuccessRes(true);
  }
}
