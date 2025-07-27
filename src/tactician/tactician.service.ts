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

  async insertMany(tacticians: Partial<Tactician>[]) {
    return this.model.insertMany(tacticians);
  }

  async upsertTacticians(tacticians: Partial<Tactician>[]) {
    // id가 이미 있으면 update, 없으면 insert
    const operations = tacticians.map((tac) => ({
      updateOne: {
        filter: { riotId: tac.riotId, gameVersion: tac.gameVersion },
        update: { $set: tac },
        upsert: true,
      },
    }));
    return this.model.bulkWrite(operations);
  }

  /** 특정 버전을 타겟으로 저장된 tactician이 있는지 확인
   * @param gameVersion TFT 버전
   * @returns 타겟 버전의 tactician이 있는지 여부. 있으면 true
   */
  async checkTactician(gameVersion: string) {
    const tactician: Tactician | null = await this.model.findOne({
      gameVersion,
    });
    return !!tactician;
  }
}
