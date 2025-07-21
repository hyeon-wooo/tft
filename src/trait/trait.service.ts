import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Trait } from './trait.schema';

@Injectable()
export class TraitService {
  constructor(
    @InjectModel(Trait.name)
    private readonly model: Model<Trait>,
  ) {}

  async checkTrait(ver: string) {
    const trait: Trait | null = await this.model.findOne({ ver });
    return !!trait;
  }

  async upsertTraits(traits: Partial<Trait>[]) {
    // id가 이미 있으면 update, 없으면 insert
    const operations = traits.map((t) => ({
      updateOne: {
        filter: { _id: t._id },
        update: { $set: t },
        upsert: true,
      },
    }));
    return this.model.bulkWrite(operations);
  }
}
