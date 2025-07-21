import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Item, ItemDocument } from './item.schema';

@Injectable()
export class ItemService {
  constructor(@InjectModel(Item.name) private model: Model<ItemDocument>) {}

  async getAll(options?: { season?: number; active?: boolean }) {
    const filter: FilterQuery<ItemDocument> = {};
    if (options) {
      if (options.season) filter.season = options.season;

      if (typeof options.active === 'boolean') filter.active = options.active;
    }

    return this.model
      .find(filter)
      .select('-__v -ts -active -season')
      .populate({
        path: 'needItems',
        model: 'Item',
        select: '-active -__v -ts -season',
      })
      .lean();
  }

  async checkItem(ver: string) {
    const item = await this.model.findOne({ ver });
    return !!item;
  }

  async insertMany(items: Partial<Item>[]) {
    return this.model.insertMany(items);
  }

  async upsertItems(items: Partial<Item>[]) {
    const operations = items.map((i) => ({
      updateOne: {
        filter: { _id: i._id },
        update: i,
        upsert: true,
      },
    }));
    await this.model.bulkWrite(operations);
  }

  async updateAllItems() {
    const items = await this.model.find({});
    const newItems = items.map((i) => {
      const obj = i.toObject();
      return { ...obj, _id: new Types.ObjectId() }; // 새 _id 할당
    });
    // 새 도큐먼트 insert
    await this.model.insertMany(newItems);
    // 기존 도큐먼트 삭제
    const ids = items.map((i) => i._id);
    await this.model.deleteMany({ _id: { $in: ids } });
  }

  async getDetailById(id: string) {
    return this.model
      .findById(id)
      .populate({
        path: 'needItems',
        model: 'Item',
        select: '-active -__v -ts -season -originalImgPath',
      })
      .select('-__v -ts -season -active')
      .lean();
  }

  async updateById(id: string, payload: Partial<Item>) {
    return this.model.findByIdAndUpdate(id, payload, { new: true });
  }

  // itemId 배열을 받아 needItems 필드를 업데이트
  async updateNeedItems(itemId: string, needItems: string[]) {
    return this.model.findByIdAndUpdate(
      new Types.ObjectId(itemId),
      { needItems: needItems.map((id) => new Types.ObjectId(id)) },
      { new: true },
    );
  }
}
