import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { LeagueHistory, LeagueHistoryDocument } from './league-history.schema';

@Injectable()
export class LeagueHistoryService {
  constructor(
    @InjectModel(LeagueHistory.name)
    private model: Model<LeagueHistoryDocument>,
  ) {}

  async findOneByFilter(filter: FilterQuery<LeagueHistoryDocument>) {
    return this.model.findOne(filter).select('-__v -_id -puuid').lean();
  }

  async upsert(puuid: string, season: number, data: Partial<LeagueHistory>) {
    await this.model.updateOne(
      { puuid, season },
      { $set: data },
      { upsert: true },
    );
  }
}
