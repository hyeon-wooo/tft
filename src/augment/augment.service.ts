import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Augment, AugmentDocument } from './augment.schema';

@Injectable()
export class AugmentService {
  constructor(
    @InjectModel(Augment.name)
    private model: Model<AugmentDocument>,
  ) {}

  async checkAugment(ver: string) {
    return await this.model.exists({ ver });
  }

  async insertAugments(augments: Partial<Augment>[]) {
    return await this.model.insertMany(augments);
  }

  async getList(ver?: string) {
    const query = ver ? { ver } : {};
    return await this.model.find(query).select('-__v').lean();
  }

  async findOneById(id: string) {
    return await this.model.findById(new Types.ObjectId(id)).lean();
  }

  async updateAugment(id: string, update: Partial<Augment>) {
    return await this.model.findByIdAndUpdate(id, update, { new: true }).lean();
  }
}
