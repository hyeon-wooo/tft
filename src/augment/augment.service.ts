import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Augment, AugmentDocument } from './augment.schema';
import { DefaultObjectService } from 'src/common/default.service';

@Injectable()
export class AugmentService extends DefaultObjectService<Augment> {
  constructor(
    @InjectModel(Augment.name)
    model: Model<Augment>,
  ) {
    super(model);
  }

  async checkAugment(gameVersion: string) {
    return await this.model.exists({ gameVersion });
  }

  async upsertAugments(augments: Partial<Augment>[]) {
    return await this.model.bulkWrite(
      augments.map((a) => ({
        updateOne: {
          filter: { riotId: a.riotId, gameVersion: a.gameVersion },
          update: { $set: a },
          upsert: true,
        },
      })),
    );
  }

  async findOneById(id: string) {
    return await this.model.findById(new Types.ObjectId(id)).lean();
  }

  async updateAugment(id: string, update: Partial<Augment>) {
    return await this.model.findByIdAndUpdate(id, update, { new: true }).lean();
  }

  async getLastActiveVersion() {
    const augment = await this.model
      .findOne({ active: true })
      .sort({ gameVersion: -1 });
    return augment?.gameVersion;
  }

  /** Record<riotId, Augment> */
  async getLastVersionAugments(): Promise<Record<string, Augment>> {
    const lastVersion = await this.getLastActiveVersion();
    if (!lastVersion) return {};

    const found = await this.model.find({ gameVersion: lastVersion }).lean();
    return found.reduce((acc, cur) => {
      if (cur.riotId) acc[cur.riotId] = cur;
      return acc;
    }, {});
  }
}
