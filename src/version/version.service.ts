import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { PatchVersion } from './version.schema';
import { FilterQuery, Model, Types } from 'mongoose';
import { DefaultObjectService } from 'src/common/default.service';
import { SeasonService } from './season/season.service';

@Injectable()
export class VersionService extends DefaultObjectService<PatchVersion> {
  constructor(
    @InjectModel(PatchVersion.name)
    model: Model<PatchVersion>,
    private seasonService: SeasonService,
  ) {
    super(model);
  }

  private latestGameVersion: string;

  async getList(filter?: FilterQuery<PatchVersion>) {
    return this.findManyQuery({
      filter,
      exclude: [
        '__v',
        'systemPatches',
        'championPatches',
        'itemPatches',
        'traitPatches',
        'augmentPatches',
      ],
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

  async getLastVersion() {
    const lastVersion = await this.model
      .findOne()
      .sort({ releaseTs: -1 })
      .lean();

    return lastVersion;
  }

  async getLastSeason() {
    const lastGameVersion = await this.getLastGameVersion();
    const lastSeason = await this.seasonService.findOne({
      filter: {
        releaseGameVersion: lastGameVersion,
      },
    });
    return lastSeason?.season ?? 14;
  }

  getNextGameVersion(currentGameVersion: string) {
    const [x, y] = currentGameVersion.split('.');
    return `${x}.${Number(y) + 1}`;
  }
}
