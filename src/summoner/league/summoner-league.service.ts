import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { LeagueEntry } from './summoner-league.schema';
import { Model } from 'mongoose';
import { ERiotQueueType } from 'src/riot/riot.enum';
import { formatDate } from 'src/lib/util/date.util';

@Injectable()
export class SummonerLeagueService {
  constructor(
    @InjectModel(LeagueEntry.name) private model: Model<LeagueEntry>,
  ) {}

  async findTierGraphByPuuid(puuid: string, season: number, limit?: number) {
    let temp = this.model
      .find({
        puuid,
        season,
        queueType: ERiotQueueType.TFT,
      })
      .sort({ date: -1 })
      .select('-__v -_id -puuid -tierTurbo -queueType -season');

    if (limit) temp = temp.limit(limit);

    const leagues = await temp.lean();

    const tierGraph = leagues
      .map((league) => ({
        tier: league.tier,
        division: league.division,
        lp: league.lp,
        date: league.date,
      }))
      .reverse();

    return tierGraph;
  }

  async upsertLeagueEntry(
    origin: {
      puuid: string;
      season: number;
      queueType: ERiotQueueType;
      date?: string;
    },
    leagueEntry: Partial<LeagueEntry>,
  ) {
    const date = origin.date || formatDate(new Date(), { seperator: '' });
    const { tier, division, tierTurbo, lp } = leagueEntry;
    return this.model
      .findOneAndUpdate(
        {
          puuid: origin.puuid,
          season: origin.season,
          queueType: origin.queueType,
          date,
        },
        {
          puuid: origin.puuid,
          season: origin.season,
          queueType: origin.queueType,
          tier,
          division,
          tierTurbo,
          lp,
          date,
        },
        {
          upsert: true,
          new: true,
        },
      )
      .lean();
  }
}
