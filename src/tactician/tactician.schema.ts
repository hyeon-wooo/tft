import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TacticianDocument = HydratedDocument<Tactician>;

@Schema()
export class Tactician {
  @Prop({ type: Number })
  // 라이엇에서 지정하는 고유ID
  _id: number;

  @Prop()
  // 기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.
  name: string;

  @Prop()
  // 이름 (한국어)
  nameKo: string;

  @Prop()
  // 이미지 경로 (ddragon baseurl과 합쳐서 사용)
  imgPath: string;

  @Prop({ index: true })
  // tft 버전 (ddragon에서 tactician 불러올 때 사용한 버전)
  ver: string;

  @Prop()
  // db에 저장한 시간 (ms timestamp)
  ts: number;
}

export const TacticianSchema = SchemaFactory.createForClass(Tactician);
