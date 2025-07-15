import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Item, ItemDocument } from './item.schema';

@Injectable()
export class ItemService {
  constructor(@InjectModel(Item.name) private model: Model<ItemDocument>) {}

  async checkItem(season: number) {
    const item = await this.model.findOne({ season });
    return !!item;
  }

  async upsertItems(items: Item[]) {
    const operations = items.map((i) => ({
      updateOne: {
        filter: { _id: i._id },
        update: i,
        upsert: true,
      },
    }));
    await this.model.bulkWrite(operations);
  }

  async getDetailById(id: string) {
    return this.model
      .findById(id)
      .populate('needItems')
      .select('-__v -ts -season -active')
      .lean();
  }

  async updateById(id: string, payload: Partial<Item>) {
    return this.model.findByIdAndUpdate(id, payload, { new: true });
  }

  // itemId 배열을 받아 needItems 필드를 업데이트
  async updateNeedItems(itemId: string, needItems: string[]) {
    return this.model.findByIdAndUpdate(itemId, { needItems }, { new: true });
  }
}
