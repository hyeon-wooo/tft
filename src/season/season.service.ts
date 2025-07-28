import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { Season } from './season.schema';
import { InjectModel } from '@nestjs/mongoose';
import { DefaultObjectService } from 'src/common/default.service';
import { VersionService } from 'src/version/version.service';

@Injectable()
export class SeasonService extends DefaultObjectService<Season> {
  constructor(
    @InjectModel(Season.name)
    model: Model<Season>,
    private readonly versionService: VersionService,
  ) {
    super(model);
  }

  async getLastSeason() {
    const lastGameVersion = await this.versionService.getLastGameVersion();
    const lastSeason = await this.findOne({
      filter: {
        releaseGameVersion: lastGameVersion,
      },
    });
    return lastSeason?.season ?? 14;
  }

  async getAllSeasonNames(): Promise<{ season: number; name: string }[]> {
    const found = await this.findMany({
      exclude: ['__v'],
      sort: { season: -1 },
    });

    return found.map((item) => ({
      season: item.season,
      name: item.name,
    }));
  }
}
