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

  async getLastVersion() {
    return this.model.findOne().sort({ releaseTs: -1 }).lean();
  }

  getNextGameVersion(currentGameVersion: string) {
    const [x, y] = currentGameVersion.split('.');
    return `${x}.${Number(y) + 1}`;
  }
}
