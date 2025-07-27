import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Trait } from './trait.schema';

@Injectable()
export class TraitService {
  constructor(
    @InjectModel(Trait.name)
    private readonly model: Model<Trait>,
  ) {}

  async checkTrait(gameVersion: string) {
    const trait: Trait | null = await this.model.findOne({ gameVersion });
    return !!trait;
  }

  async getLastActiveVersion() {
    const item = await this.model
      .findOne({ active: true })
      .sort({ gameVersion: -1 });
    return item?.gameVersion;
  }

  async insertMany(traits: Partial<Trait>[]) {
    return this.model.insertMany(traits);
  }

  async upsertTraits(traits: Partial<Trait>[]) {
    // id가 이미 있으면 update, 없으면 insert
    const operations = traits.map((t) => ({
      updateOne: {
        filter: { riotId: t.riotId, gameVersion: t.gameVersion },
        update: { $set: t },
        upsert: true,
      },
    }));
    return this.model.bulkWrite(operations);
  }

  /** Record<riotId, Trait> */
  async getLastVersionTraits(): Promise<Record<string, Trait>> {
    const lastVersion = await this.getLastActiveVersion();
    if (!lastVersion) return {};

    const found = await this.model.find({ gameVersion: lastVersion }).lean();
    return found.reduce((acc, cur) => {
      if (cur.riotId) acc[cur.riotId] = cur;
      return acc;
    }, {});
  }

  async getList(filter: FilterQuery<Trait>) {
    const traits = await this.model.find(filter).select('-__v -ts').lean();
    return traits;
  }

  async updateById(id: string, payload: Partial<Trait>) {
    return this.model.findByIdAndUpdate(new Types.ObjectId(id), payload, {
      new: true,
    });
  }
}
