import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SettingDocument = HydratedDocument<Setting>;

@Schema()
export class Setting {
  @Prop({ type: Number, auto: true })
  id: number;

  @Prop({ type: Date })
  // 버전 적용 시간
  tftVersionUpdatedAt: Date;

  @Prop()
  // 현재 적용된 tft 버전
  currentTftVersion: string;

  @Prop()
  // 최신 tft 버전
  latestTftVersion: string;

  @Prop({ type: Number, default: 14 })
  // 현재 적용된 시즌
  currentSeason: number;

  // 랭킹정보 갱신완료일시
  @Prop({ type: Number, default: Date.now })
  rankingUpdatedTs: number;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);
