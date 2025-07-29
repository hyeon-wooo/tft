import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Item } from './item.schema';
import { DefaultObjectService } from 'src/common/default.service';

@Injectable()
export class ItemService extends DefaultObjectService<Item> {
  constructor(@InjectModel(Item.name) model: Model<Item>) {
    super(model);
  }

  private cachedItemsByGameVersion: Record<string, Item[]> = {};

  async setCachedItemsByGameVersion(gameVersion: string) {
    const items = await this.model
      .find({ gameVersion })
      .select('-__v -ts -active')
      .lean();
    this.cachedItemsByGameVersion[gameVersion] = items;

    setTimeout(
      () => {
        delete this.cachedItemsByGameVersion[gameVersion];
      },
      1000 * 60 * 60,
    ); // 60분 후 캐시 삭제
  }

  async getItemsByGameVersion(gameVersion: string) {
    if (!this.cachedItemsByGameVersion[gameVersion])
      await this.setCachedItemsByGameVersion(gameVersion);

    return this.cachedItemsByGameVersion[gameVersion];
  }

  async getAll(options?: { gameVersion?: string; active?: boolean }) {
    const filter: FilterQuery<Item> = {};
    if (options) {
      if (options.gameVersion) filter.gameVersion = options.gameVersion;

      if (typeof options.active === 'boolean') filter.active = options.active;
    }

    return (
      this.model
        .find(filter)
        .select('-__v -ts -active -gameVersion')
        // .populate({
        //   path: 'needItems',
        //   model: 'Item',
        //   select: '-active -__v -ts -season',
        // })
        .lean()
    );
  }

  async getLastActiveVersion() {
    const item = await this.model
      .findOne({ active: true })
      .sort({ gameVersion: -1 });
    return item?.gameVersion;
  }

  /** Record<riotId, Item> */
  async getVersionItems(gameVersion: string): Promise<Record<string, Item>> {
    if (!gameVersion) return {};

    const found = await this.model.find({ gameVersion }).lean();
    return found.reduce((acc, cur) => {
      if (cur.riotId) acc[cur.riotId] = cur;
      return acc;
    }, {});
  }

  /** Record<riotId, Item> */
  async getLastVersionItems(): Promise<Record<string, Item>> {
    const lastVersion = await this.getLastActiveVersion();
    if (!lastVersion) return {};

    const found = await this.model.find({ gameVersion: lastVersion }).lean();
    return found.reduce((acc, cur) => {
      if (cur.riotId) acc[cur.riotId] = cur;
      return acc;
    }, {});
  }

  async checkItem(ver: string) {
    const item = await this.model.findOne({ ver });
    return !!item;
  }

  async upsertItems(items: Partial<Item>[]) {
    const operations = items.map((i) => ({
      updateOne: {
        filter: { riotId: i.riotId, gameVersion: i.gameVersion },
        update: { $set: i },
        upsert: true,
      },
    }));
    await this.model.bulkWrite(operations);
  }

  async updateAllItems() {
    const items = await this.model.find({});
    await this.model.updateMany({}, [
      {
        $set: {
          id: null,
        },
      },
    ]);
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
    return this.model.findByIdAndUpdate(new Types.ObjectId(id), payload, {
      new: true,
    });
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
