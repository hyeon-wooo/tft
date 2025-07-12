import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Item, ItemDocument } from './item.schema';

@Injectable()
export class ItemService {
  constructor(@InjectModel(Item.name) private itemModel: Model<ItemDocument>) {}

  async checkItem(season: number) {
    const item = await this.itemModel.findOne({ season });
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
    await this.itemModel.bulkWrite(operations);
  }
}
