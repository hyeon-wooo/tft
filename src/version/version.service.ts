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

  async updateById(id: string | Types.ObjectId, body: Partial<PatchVersion>) {
    return this.model.findByIdAndUpdate(id, body);
  }

  async create(body: Partial<PatchVersion>) {
    await this.model.insertOne(body);
    return;
  }
}
