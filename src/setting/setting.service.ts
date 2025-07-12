import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { Setting } from './setting.schema';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class SettingService {
  constructor(
    @InjectModel(Setting.name)
    private readonly model: Model<Setting>,
  ) {}

  async getCurrentTftVersion(): Promise<string> {
    const setting = await this.model.find();
    return setting[0]?.currentTftVersion ?? '14.18.1';
  }
}
