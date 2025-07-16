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

  async upsertLeagueEntry(
    puuid: string,
    season: number,
    queueType: ERiotQueueType,
    leagueEntry: Partial<LeagueEntry>,
  ) {
    const date = formatDate(new Date(), { seperator: '' });
    return this.model
      .findOneAndUpdate(
        { puuid, season, queueType, date },
        { ...leagueEntry, date },
        {
          upsert: true,
          new: true,
        },
      )
      .lean();
  }
}
