import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { EAugmentColor } from './augment.enum';
import { DefaultDocument } from 'src/common/default.schema';

export type AugmentDocument = HydratedDocument<Augment>;

@Schema()
export class Augment extends DefaultDocument {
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

  // 이미지 url
  @Prop({ type: String })
  url: string;

  // 증강체 색상
  @Prop({ type: String, enum: EAugmentColor, default: EAugmentColor.SILVER })
  color: EAugmentColor;

  @Prop({ index: true })
  // tft 버전 (ddragon에서 불러올 때 사용한 버전에서 X.Y 부분)
  gameVersion: string;

  @Prop({ type: Boolean, default: true })
  active: boolean;
}

export const AugmentSchema = SchemaFactory.createForClass(Augment);
