import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Champ, ChampDocument } from './champ.schema';
import { Model } from 'mongoose';

@Injectable()
export class ChampService {
  constructor(
    @InjectModel(Champ.name) private champModel: Model<ChampDocument>,
  ) {}

  async checkChamp(season: number) {
    const champ: Champ | null = await this.champModel.findOne({ season });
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
    await this.champModel.bulkWrite(operations);
  }

  async connectImageToChamp(champId: string, imageId: string) {
    // champId로 챔피언을 찾고 image 필드를 imageId로 업데이트
    const updatedChamp = await this.champModel.findByIdAndUpdate(
      champId,
      { image: imageId },
      { new: true },
    );
    return updatedChamp;
  }

  async getDetailById(champId: string) {
    // champId로 챔피언을 찾고 image 필드를 populate해서 반환
    return this.champModel.findById(champId).populate('image');
  }
}
