import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Summoner, SummonerDocument } from './summoner.schema';
import { RiotService } from 'src/riot/riot.service';
import { ERiotPlatform, ERiotQueueType, ERiotRegion } from 'src/riot/riot.enum';
import { SettingService } from 'src/setting/setting.service';
import { LeagueHistoryService } from './league-history/league-history.service';
import { TierHistoryService } from './tier-history/tier-history.service';
import { DefaultObjectService } from 'src/common/default.service';
import { SeasonService } from 'src/season/season.service';

@Injectable()
export class SummonerService {
  constructor(
    @InjectModel(Summoner.name) private model: Model<Summoner>,
    private readonly tierHistoryService: TierHistoryService,
    private readonly riotService: RiotService,
    private readonly leagueHistoryService: LeagueHistoryService,
    private readonly seasonService: SeasonService,
  ) {}

  async getSummonerList() {
    return this.model.find().lean();
  }

  /** 소환사 상세정보 조회
   * - db에 등록되지 않은 소환사면 fetch -> insert -> select
   * - db에 등록된 puuid인데, db에등록된 name/tag와 인자로 받은 name/tag가 다르면 db에 최신화
   */
  async getSummonerDetail(name: string, tag: string) {
    const puuid = await this.riotService.getPuuid(name, tag);
    if (!puuid) return null;

    let found = await this.model.findOne({ _id: puuid }).select('-__v').lean();
    if (!found) {
      await this.fetchSummoner(name, tag);
      await this.refreshRankByPuuid(puuid);
      found = await this.model.findOne({ _id: puuid }).select('-__v').lean();
    }
    if (!found) return null;

    if (found.name !== name || found.tag !== tag) {
      await this.model
        .findByIdAndUpdate(found._id, { name, tag }, { new: true })
        .lean();
      found.name = name;
      found.tag = tag;
    }

    return found;
  }

  async updateById(id: string, data: Partial<Summoner>) {
    return this.model.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  // 소환사의 특정시즌 랭겜성적
  async getSummonerLeagueHistory(id: string, season: number) {
    return this.leagueHistoryService.findOneByFilter({
      puuid: id,
      season,
    });
  }

  async getSummonerUpdating(id: string) {
    const found = await this.model
      .findOne({ _id: id })
      .select('updating lastUpdatedTs')
      .lean();
    if (!found) return null;

    return {
      updatedTs: found.lastUpdatedTs,
      updating: found.updating,
    };
  }

  async fetchSummoner(name: string, tag: string) {
    const puuid = await this.riotService.getPuuid(name, tag);
    if (!puuid) return null;

    const summoner = await this.riotService.getSummoner(puuid);
    if (!summoner) return null;

    await this.upsertSummoner({
      _id: puuid,
      name,
      tag,
      level: summoner.summonerLevel,
      profileIconId: summoner.profileIconId,
      platform: ERiotPlatform.KR,
      region: ERiotRegion.ASIA,
    });

    return puuid;
  }

  /** 특정 유저의 랭크 정보 새로고침 */
  async refreshRankByPuuid(puuid: string) {
    const season = await this.seasonService.getLastSeason();

    const leagueEntries = await this.riotService.getLeagueEntriesByPuuid(puuid);
    if (!leagueEntries) return null;

    for (const entry of leagueEntries) {
      switch (entry.queueType) {
        case ERiotQueueType.TFT:
          // 랭겜은 league history에도 upsert
          await this.leagueHistoryService.upsert(puuid, season, {
            lp: entry.leaguePoints,
            tier: entry.tier,
            division: entry.rank,
            games: entry.wins + entry.losses,
            top4: entry.wins,
          });

        case ERiotQueueType.DOUBLE:
          const league = {
            lp: entry.leaguePoints,
            tier: entry.tier,
            division: entry.rank,
            tierTurbo: null,
          };
          await this.tierHistoryService.upsertTierHistory(
            {
              puuid,
              season,
              queueType: entry.queueType,
            },
            {
              puuid,
              season,
              queueType: entry.queueType,
              ...league,
            },
          );

          break;

        case ERiotQueueType.TURBO:
          const league2 = {
            lp: entry.ratedRating ?? 0,
            tier: null,
            division: null,
            tierTurbo: entry.ratedTier,
          };
          await this.tierHistoryService.upsertTierHistory(
            {
              puuid,
              season,
              queueType: entry.queueType,
            },
            {
              puuid,
              season,
              queueType: entry.queueType,
              ...league2,
            },
          );

          break;
      }
    }

    return true;
  }

  async getSummonerById(id: string) {
    return this.model.findById(id).lean();
  }

  async getSummonersById(ids: string[]) {
    return this.model.find({ _id: { $in: ids } }).lean();
  }
  async getSummonerByIds(id: string[]) {
    return this.model.findById(id).lean();
  }

  async upsertSummoner(summoner: Partial<Summoner>) {
    return this.model
      .findOneAndUpdate({ _id: summoner._id }, summoner, {
        upsert: true,
        new: true,
      })
      .lean();
  }
}
