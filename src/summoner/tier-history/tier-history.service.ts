import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { TierHistory } from './tier-history.schema';
import { Model } from 'mongoose';
import { ERiotQueueType } from 'src/riot/riot.enum';
import { formatDate } from 'src/lib/util/date.util';

@Injectable()
export class TierHistoryService {
  constructor(
    @InjectModel(TierHistory.name)
    private model: Model<TierHistory>,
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

  async findLastOne(puuid: string, queueType: ERiotQueueType, season: number) {
    return this.model
      .findOne({ puuid, queueType, season })
      .sort({ date: -1 })
      .select('-__v -_id -puuid -queueType -season -date')
      .lean();
  }

  async upsertTierHistory(
    origin: {
      puuid: string;
      season: number;
      queueType: ERiotQueueType;
      date?: string;
    },
    tierHistory: Partial<TierHistory>,
  ) {
    const date = origin.date || formatDate(new Date(), { seperator: '' });
    const { tier, division, tierTurbo, lp } = tierHistory;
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
