import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { EImageUsage } from './image.enum';

export type ImageDocument = HydratedDocument<Image>;

@Schema()
export class Image {
  @Prop({ type: String, enum: EImageUsage, default: EImageUsage.OTHER })
  usage: EImageUsage;

  @Prop({ type: String, required: false })
  // 원본 경로
  path?: string;

  @Prop({ type: String, required: false })
  // 256 x 256
  path256?: string;

  @Prop({ type: String, required: false })
  // 128 x 128
  path128?: string;

  @Prop({ type: String, required: false })
  // 64 x 64
  path64?: string;

  @Prop({ type: Boolean, default: false })
  // s3에 업로드 되었는지 여부
  isUploadedS3: boolean;

  @Prop({ type: Number, default: Date.now })
  // db에 저장한 시간 (ms timestamp)
  ts?: number;

  // 설명
  @Prop({ type: [String], required: false })
  descriptions?: string[];

  // 효과
  @Prop({ type: [String], required: false })
  effects?: string[];

  // 조합에 필요한 아이템 ID 배열
  @Prop({ type: [String], required: false })
  needIds?: string[];
}

export const ImageSchema = SchemaFactory.createForClass(Image);
