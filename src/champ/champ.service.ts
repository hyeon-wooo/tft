import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Champ, ChampDocument } from './champ.schema';
import { FilterQuery, Model, Types } from 'mongoose';
import { ConnectRecommendItemsToChampItemDTO } from './dto/champ.dto';
import { DefaultObjectService } from 'src/common/default.service';

@Injectable()
export class ChampService {
  constructor(@InjectModel(Champ.name) private model: Model<Champ>) {}

  private cachedChampsBySeason: Record<number, Champ[]> = {};

  async setCachedChampsBySeason(season: number) {
    const champs = await this.model
      .find({ season })
      .select('-__v -ts -isRealChamp -active -season')
      .populate('image')
      .populate('skill.image')
      .populate('traits')
      .lean();
    this.cachedChampsBySeason[season] = champs;

    setTimeout(
      () => {
        delete this.cachedChampsBySeason[season];
      },
      1000 * 60 * 60,
    ); // 60분 후 캐시 삭제
  }

  async getChampsBySeason(season: number) {
    if (!this.cachedChampsBySeason[season])
      await this.setCachedChampsBySeason(season);

    return this.cachedChampsBySeason[season];
  }

  async findMany(options?: {
    filter?: FilterQuery<ChampDocument>;
    select?: string;
    populate?: string;
  }) {
    return this.model.find(options?.filter ?? {}).lean();
  }

  async getAll(options?: {
    season?: number;
    isRealChamp?: boolean;
    active?: boolean;
  }) {
    const filter: FilterQuery<ChampDocument> = {};
    if (options) {
      if (options.season) filter.season = options.season;

      if (typeof options.isRealChamp === 'boolean')
        filter.isRealChamp = options.isRealChamp;

      if (typeof options.active === 'boolean') filter.active = options.active;
    }

    return this.model
      .find(filter)
      .select('-__v -ts -isRealChamp -active -season')
      .populate('image')
      .populate('traits')
      .lean();
  }

  async getDetailById(id: string) {
    return this.model
      .findById(id)
      .populate('image')
      .populate('skill.image')
      .populate('traits')
      .select('-__v -ts -isRealChamp')
      .populate({
        path: 'recommendItems.items',
        model: 'Item',
        select: '-active -__v -ts',
        populate: {
          path: 'needItems', // Item 스키마의 needItems 필드
          model: 'Item',
          select: '-active -__v -ts -season',
        },
      })
      .lean();
  }

  async updateById(id: string, payload: Partial<Champ>) {
    return this.model.findByIdAndUpdate(id, payload, { new: true });
  }

  async checkChamp(season: number) {
    const champ: Champ | null = await this.model.findOne({ season });
    return !!champ;
  }

  async upsertChamps(champs: Champ[]) {
    const operations = champs.map((c) => ({
      updateOne: {
        filter: { _id: c._id },
        update: c,
        upsert: true,
      },
    }));
    await this.model.bulkWrite(operations);
  }

  async connectImageToChamp(champId: string, imageId: string) {
    // champId로 챔피언을 찾고 image 필드를 imageId로 업데이트
    const updatedChamp = await this.model.findByIdAndUpdate(
      champId,
      { image: imageId },
      { new: true },
    );
    return updatedChamp;
  }

  async connectTraitsToChamp(champId: string, traitIds: string[]) {
    // champId로 챔피언을 찾아 traits 필드를 traitIds로 업데이트
    const updatedChamp = await this.model
      .findByIdAndUpdate(champId, { traits: traitIds }, { new: true })
      .populate('traits');
    return updatedChamp;
  }

  async connectRecommendItemsToChamp(
    champId: string,
    recommendItems: ConnectRecommendItemsToChampItemDTO[],
  ) {
    const recommendItemsForSave = recommendItems.map((item) => ({
      items: item.itemIds,
      avgRank: item.avgRank,
      top4Rate: item.top4Rate,
      top1Rate: item.top1Rate,
      games: item.games,
    }));

    const updatedChamp = await this.model
      .findByIdAndUpdate(
        champId,
        { recommendItems: recommendItemsForSave },
        { new: true },
      )
      .populate('recommendItems.items'); // populate도 추가

    return updatedChamp;
  }
}
