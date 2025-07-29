import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { PatchVersion } from './version.schema';
import { FilterQuery, Model, Types } from 'mongoose';
import { DefaultObjectService } from 'src/common/default.service';

@Injectable()
export class VersionService extends DefaultObjectService<PatchVersion> {
  constructor(
    @InjectModel(PatchVersion.name)
    model: Model<PatchVersion>,
  ) {
    super(model);
  }

  private latestGameVersion: string;

  async getList(filter?: FilterQuery<PatchVersion>) {
    return this.findManyQuery({
      filter,
      exclude: ['__v'],
    })
      .sort({ releaseTs: -1 })
      .lean();
  }

  async getDetail(id: string) {
    return this.model.findById(id).lean();
  }

  async getLastGameVersion() {
    if (!this.latestGameVersion) {
      const lastVersion = await this.model
        .findOne()
        .sort({ releaseTs: -1 })
        .lean();
      if (lastVersion?.gameVersion) {
        this.latestGameVersion = lastVersion.gameVersion;
      }
    }
    return this.latestGameVersion;
  }

  async getLastVersions(count: number = 1) {
    const versions = await this.model
      .find()
      .sort({ releaseTs: -1 })
      .limit(count)
      .lean();

    return versions;
  }

  async getLastVersionBySeason(season: number) {
    const version = await this.model.findOne({ season }).lean();

    return version?.gameVersion ?? null;
  }

  async getActiveGameVersions() {
    const lastVersion = await this.model
      .find({
        active: true,
        gameVersion: { $ne: null },
      })
      .sort({ releaseTs: -1 })
      .lean();

    return lastVersion.map((v) => v.gameVersion) as string[];
  }

  getNextGameVersion(currentGameVersion: string) {
    const [x, y] = currentGameVersion.split('.');
    return `${x}.${Number(y) + 1}`;
  }
}
