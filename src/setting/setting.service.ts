import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { Setting } from './setting.schema';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class SettingService {
  private currentSetting: Setting | null = null;

  constructor(
    @InjectModel(Setting.name)
    private readonly model: Model<Setting>,
  ) {}

  async getSetting() {
    if (!this.currentSetting) {
      const setting = await this.model.find();
      this.currentSetting = setting[0] ?? null;
    }
    return this.currentSetting;
  }
  async setSetting(latestTftVersion: string) {
    const setting = await this.model.create({
      tftVersionUpdatedAt: new Date(),
      currentTftVersion: latestTftVersion,
      latestTftVersion,
    });
    return setting;
  }

  async setRankingUpdatedTs() {
    const setting = await this.model.find();
    setting[0].rankingUpdatedTs = Date.now();
    await setting[0].save();
  }

  async getCurrentTftVersion(): Promise<string> {
    const setting = await this.model.find();
    return setting[0]?.currentTftVersion ?? '14.18.1';
  }
}
