import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Trait } from './trait.schema';
import { DefaultObjectService } from 'src/common/default.service';

@Injectable()
export class TraitService extends DefaultObjectService<Trait> {
  constructor(@InjectModel(Trait.name) model: Model<Trait>) {
    super(model);
  }

  private cachedTraitsByGameVersion: Record<string, Trait[]> = {};

  async setCachedTraitsByGameVersion(gameVersion: string) {
    const traits = await this.model
      .find({ gameVersion })
      .select('-__v -ts -active -gameVersion')
      .lean();
    this.cachedTraitsByGameVersion[gameVersion] = traits;

    setTimeout(
      () => {
        delete this.cachedTraitsByGameVersion[gameVersion];
      },
      1000 * 60 * 60,
    ); // 60분 후 캐시 삭제
  }

  async getTraitsByGameVersion(gameVersion: string) {
    if (!this.cachedTraitsByGameVersion[gameVersion])
      await this.setCachedTraitsByGameVersion(gameVersion);

    return this.cachedTraitsByGameVersion[gameVersion];
  }

  async checkTrait(gameVersion: string) {
    const trait: Trait | null = await this.model.findOne({ gameVersion });
    return !!trait;
  }

  async getLastActiveVersion() {
    const trait = await this.model
      .findOne({ active: true })
      .sort({ gameVersion: -1 });
    return trait?.gameVersion;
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
}
