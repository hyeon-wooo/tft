import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { EAugmentColor } from './augment.enum';

export type AugmentDocument = HydratedDocument<Augment>;

@Schema()
export class Augment {
  @Prop({ type: Types.ObjectId })
  _id: Types.ObjectId;

  // 라이엇에서 관리하는 고유ID
  @Prop({ type: String })
  riotId: string;

  @Prop({ type: String })
  name: string;

  // 설명
  @Prop({ type: String })
  description: string;

  // 이미지 경로. ddragon baseurl과 합쳐서 사용
  @Prop({ type: String })
  imgPath: string;

  // 증강체 색상
  @Prop({ type: String, enum: EAugmentColor, default: EAugmentColor.SILVER })
  color: EAugmentColor;

  // TFT패치버전
  @Prop({ type: String })
  ver: string;
}

export const AugmentSchema = SchemaFactory.createForClass(Augment);
