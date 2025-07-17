import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Ranking, RankingDocument } from './ranking.schema';
import { FilterQuery, Model } from 'mongoose';
import {
  ERiotLeagueDivision,
  ERiotQueueType,
  ERiotTier,
  ERiotTierRest,
  ERiotTierTop,
} from 'src/riot/riot.enum';
import {
  RiotLeagueEntryDTO,
  RiotLeagueItemDTO,
} from 'src/riot/dtos/riot.league.dto';
import { RiotService } from 'src/riot/riot.service';

@Injectable()
export class RankingService {
  private readonly logger = new Logger(RankingService.name);

  constructor(
    @InjectModel(Ranking.name)
    private model: Model<RankingDocument>,
    private riotService: RiotService,
  ) {}

  async getLastTs() {
    const res = await this.model.findOne({ active: true }).sort({ ts: -1 });
    return res?.ts ?? 0;
  }

  async activateByTs(ts: number, active: boolean) {
    await this.model.updateMany({ ts }, { active });
  }
  async deleteByTs(ts: number, queueType: ERiotQueueType) {
    await this.model.deleteMany({ ts: { $lt: ts }, queueType });
  }

  async insertMany(rankings: Partial<Ranking>[]) {
    await this.model.insertMany(rankings);
  }

  async getRankingsByQueue(
    from: number,
    limit: number,
    queue: ERiotQueueType,
    tier?: ERiotTier,
  ) {
    const filter: FilterQuery<RankingDocument> = {
      queueType: queue,
      active: true,
    };

    if (tier) filter.tier = tier;

    const res = await this.model
      .find(filter)
      .select('-__v -active -ts -_id -queueType -tierTurbo')
      .sort({ lp: -1 })
      .skip(from)
      .limit(limit)
      .lean();
    return res;
  }

  async flushRankingsByQueue(queueType: ERiotQueueType) {
    const ts = Date.now();

    const parse = async (
      leagueItem: RiotLeagueItemDTO | RiotLeagueEntryDTO,
      options: {
        queue: ERiotQueueType;
        tier: ERiotTier;
        division: ERiotLeagueDivision;
      },
    ) => {
      // upsert summoner.rankLeague or summoner.doubleUpLeague

      const { queue, tier, division } = options;
      const { puuid } = leagueItem;

      // const fetchedSummoner = await this.riotService.getSummoner(puuid);
      // if (!fetchedSummoner) return;
      const summonerName = await this.riotService.getSummonerNameByPuuid(puuid);
      if (!summonerName) return;

      const ranking: Partial<Ranking> = {
        puuid,
        queueType: queue,
        name: summonerName.name,
        tag: summonerName.tag,
        ts,
        active: false,
        tier,
        division,
        tierTurbo: null,
        lp: leagueItem.leaguePoints,
        top4: leagueItem.wins,
        games: leagueItem.wins + leagueItem.losses,
      };

      await this.insertMany([ranking]);
      // const summoner: Partial<Summoner> = {
      //   _id: puuid,
      //   name: summonerName.name,
      //   tag: summonerName.tag,
      //   profileIconId: fetchedSummoner.profileIconId,
      //   level: fetchedSummoner.summonerLevel,
      // };

      // summoner[queue === ERiotQueueType.TFT ? 'rankLeague' : 'doubleUpLeague'] =
      //   {
      //     lp: leagueItem.leaguePoints,
      //     top4: leagueItem.wins,
      //     games: leagueItem.wins + leagueItem.losses,
      //     tier,
      //     division,
      //     tierTurbo: null,
      //   };

      // await this.summonerService.upsertSummoner(summoner);

      // await this.summonerLeagueService.upsertLeagueEntry(
      //   {
      //     puuid,
      //     season: currentSeason,
      //     queueType: queue,
      //     date,
      //   },
      //   {
      //     lp: leagueItem.leaguePoints,
      //     tier,
      //     division,
      //     tierTurbo: null,
      //   },
      // );
    };

    console.time('그마챌 랭킹 업데이트');
    // 그마챌 랭킹 업데이트
    for (const tierTop of [
      ERiotTierTop.CHALLENGER,
      ERiotTierTop.GRANDMASTER,
      ERiotTierTop.MASTER,
    ]) {
      const leagueItems = await this.riotService.getLeagueItems(tierTop);
      if (!leagueItems) return;
      const slicedLeagueItems = leagueItems.slice(0, 300);
      for (const leagueItem of slicedLeagueItems) {
        await parse(leagueItem, {
          queue: ERiotQueueType.TFT,
          tier: tierTop as unknown as ERiotTier,
          division: ERiotLeagueDivision.ONE,
        });
      }

      this.logger.debug(`[League] ${tierTop} 랭킹 업데이트 완료`);
    }
    console.timeEnd('그마챌 랭킹 업데이트');

    // 나머지티어. 티어별 500명씩.
    const limit = 500;
    for (const tier of [
      ERiotTier.DIAMOND,
      ERiotTier.PLATINUM,
      ERiotTier.GOLD,
      ERiotTier.SILVER,
      ERiotTier.BRONZE,
      ERiotTier.IRON,
    ]) {
      // 500명 랭크정보 fetch
      let currentDivision: ERiotLeagueDivision = ERiotLeagueDivision.ONE;
      let page = 1;
      const leagueEntries: RiotLeagueEntryDTO[] = [];

      while (leagueEntries.length < limit) {
        const entries = await this.riotService.getLeagueEntriesByTier(
          tier as unknown as ERiotTierRest,
          currentDivision,
          page,
        );
        if (!entries) break;
        leagueEntries.push(...entries);
        if (leagueEntries.length >= limit) break;
        if (entries.length < 100) {
          if (currentDivision === ERiotLeagueDivision.FOUR) break;
          currentDivision =
            currentDivision === ERiotLeagueDivision.ONE
              ? ERiotLeagueDivision.TWO
              : currentDivision === ERiotLeagueDivision.TWO
                ? ERiotLeagueDivision.THREE
                : ERiotLeagueDivision.FOUR;
        }
        page++;
      }

      // 500명 채운 후 한꺼번에 parse
      for (const entry of leagueEntries.slice(0, limit)) {
        await parse(entry, {
          queue: ERiotQueueType.TFT,
          tier: entry.tier as unknown as ERiotTier,
          division: entry.rank,
        });
      }

      this.logger.debug(`[League] ${tier} 랭킹 업데이트 완료`);
    }

    await this.activateByTs(ts, true);
    await this.deleteByTs(ts, queueType);

    this.logger.debug(`[League] ${queueType} 랭킹 업데이트 완료`);
  }
}
