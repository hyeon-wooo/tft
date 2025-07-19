import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Tactician } from './tactician.schema';
import { Model } from 'mongoose';

@Injectable()
export class TacticianService {
  constructor(
    @InjectModel(Tactician.name)
    private readonly model: Model<Tactician>,
  ) {}

  async findAll() {
    return this.model.find({}).select('-__v -ts').lean();
  }

  /** 특정 버전을 타겟으로 저장된 tactician이 있는지 확인
   * @param ver TFT 버전
   * @returns 타겟 버전의 tactician이 있는지 여부. 있으면 true
   */
  async checkTactician(ver: string) {
    const tactician: Tactician | null = await this.model.findOne({ ver });
    return !!tactician;
  }

  async upsertTacticians(tacticians: Tactician[]) {
    // id가 이미 있으면 update, 없으면 insert
    const operations = tacticians.map((tac) => ({
      updateOne: {
        filter: { _id: tac._id },
        update: { $set: tac },
        upsert: true,
      },
    }));
    return this.model.bulkWrite(operations);
  }
}
