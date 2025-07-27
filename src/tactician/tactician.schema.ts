import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TacticianDocument = HydratedDocument<Tactician>;

@Schema()
export class Tactician {
  @Prop({ type: Types.ObjectId })
  _id: number;

  @Prop()
  // 라이엇에서 지정하는 고유ID
  riotId: number;

  @Prop()
  // 기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.
  name: string;

  @Prop()
  // 이름 (한국어)
  nameKo: string;

  @Prop()
  // 이미지 url
  url: string;

  @Prop({ type: Number })
  // 라이엇에서 지정한 등급
  tier: number;

  @Prop({ index: true })
  // tft 버전 (ddragon에서 불러올 때 사용한 버전에서 X.Y 부분)
  gameVersion: string;
}

export const TacticianSchema = SchemaFactory.createForClass(Tactician);
