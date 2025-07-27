import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  MatchParticipant,
  MatchParticipantDocument,
} from './match-participant.schema';
import { FilterQuery, Model } from 'mongoose';
import { Match } from '../match.schema';
import { Item } from 'src/item/item.schema';
import { ERiotQueueType } from 'src/riot/riot.enum';
import { VersionService } from 'src/version/version.service';

@Injectable()
export class MatchParticipantService {
  constructor(
    @InjectModel(MatchParticipant.name) private model: Model<MatchParticipant>,
    private versionService: VersionService,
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
      queue?: ERiotQueueType;
    },
  ): Promise<Match[]> {
    const gameVersions = (await this.versionService.getList()).map(
      (v) => v.gameVersion,
    );

    const filter: FilterQuery<MatchParticipantDocument> = {
      puuid,
      gameVersion: { $in: gameVersions },
    };
    if (options.queue) filter.queue = options.queue;

    const found = await this.model
      .find(filter)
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

  async findManyByFilter(
    filter: FilterQuery<MatchParticipantDocument>,
    options?: {
      limit?: number;
    },
  ) {
    const limit = options?.limit;

    let temp = this.model.find(filter).select('-_id -__v');
    if (limit) temp = temp.limit(limit);

    return temp.lean();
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
