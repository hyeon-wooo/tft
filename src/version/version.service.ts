import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { PatchVersion } from './version.schema';
import { FilterQuery, Model, Types } from 'mongoose';

@Injectable()
export class VersionService {
  constructor(
    @InjectModel(PatchVersion.name)
    private model: Model<PatchVersion>,
  ) {}

  async getList(filter?: FilterQuery<PatchVersion>) {
    return this.model
      .find(filter ?? {})
      .select(
        '-__v -systemPatches -championPatches -itemPatches -traitPatches -augmentPatches',
      )
      .sort({ releaseTs: -1 })
      .lean();
  }

  async getDetail(id: string) {
    return this.model.findById(id).lean();
  }

  async getLastVersion() {
    return this.model.findOne().sort({ releaseTs: -1 }).lean();
  }

  async updateById(id: string | Types.ObjectId, body: Partial<PatchVersion>) {
    return this.model.findByIdAndUpdate(new Types.ObjectId(id), body);
  }

  async create(body: Partial<PatchVersion>) {
    await this.model.create({ ...body, _id: new Types.ObjectId() });
    return;
  }

  getNextGameVersion(currentGameVersion: string) {
    const [x, y] = currentGameVersion.split('.');
    return `${x}.${Number(y) + 1}`;
  }
}
