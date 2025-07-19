import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  MatchParticipant,
  MatchParticipantDocument,
} from './match-participant.schema';
import { FilterQuery, Model } from 'mongoose';
import { Match } from '../match.schema';
import { Item } from 'src/item/item.schema';

@Injectable()
export class MatchParticipantService {
  constructor(
    @InjectModel(MatchParticipant.name) private model: Model<MatchParticipant>,
  ) {}

  async create(
    matchParticipant: Omit<MatchParticipant, '_id'>,
  ): Promise<MatchParticipant> {
    return this.model.insertOne(matchParticipant);
  }
  async createMany(
    matchParticipants: Omit<MatchParticipant, '_id'>[],
  ): Promise<MatchParticipant[]> {
    return this.model.insertMany(matchParticipants, { ordered: false });
  }
  async count(filter: FilterQuery<MatchParticipantDocument>) {
    return this.model.countDocuments(filter);
  }

  async findMatchesByPuuid(
    puuid: string,
    options: {
      from: number;
      limit: number;
    },
  ): Promise<Match[]> {
    const found = await this.model
      .find({ puuid })
      .select('-_id -__v')
      .populate({
        path: 'match',
        model: Match.name,
        select: '-__v',
        // populate: {
        //   path: 'participants.units.items',
        //   model: Item.name,
        //   select: '-active -__v -ts -season -nameKo',
        //   populate: {
        //     path: 'needItems',
        //     model: 'Item',
        //     select: '-active -__v -ts -season -nameKo',
        //   },
        // },
      })
      .skip(options.from)
      .limit(options.limit)
      .lean();

    return found.map((item) => item.match as Match);
  }

  async upsertMany(matchParticipants: Partial<MatchParticipant>[]) {
    const operations = matchParticipants.map((p) => ({
      updateOne: {
        filter: { puuid: p.puuid, matchId: p.matchId },
        update: { $set: p },
        upsert: true,
      },
    }));
    return this.model.bulkWrite(operations);
  }
}
