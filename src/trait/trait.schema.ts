import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Champ } from 'src/champ/champ.schema';
import { DefaultDocument } from 'src/common/default.schema';

export type TraitDocument = HydratedDocument<Trait>;

class TraitEffect {
  @Prop({ type: Number })
  championCount: number;

  @Prop({ type: String })
  description: string;
}

@Schema()
export class Trait extends DefaultDocument {
  @Prop({ type: Types.ObjectId, auto: true })
  _id: string;

  @Prop({ type: String })
  riotId: string;

  @Prop()
  // 기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.
  name: string;

  @Prop()
  // 이름 (한국어)
  nameKo: string;

  @Prop({ type: [String], default: [] })
  // 설명
  descriptions: string[];

  @Prop({ type: [String], default: [] })
  // 소속 챔피언ID 배열
  championIds: string[];

  @Prop()
  // 이미지 경로 (ddragon baseurl과 합쳐서 사용)
  url: string;

  @Prop({ type: [TraitEffect], default: [] })
  effects: TraitEffect[];

  @Prop({ index: true })
  // tft 버전 (ddragon에서 불러올 때 사용한 버전에서 X.Y 부분)
  gameVersion: string;

  @Prop({ type: Boolean, default: true })
  // 활성화 여부
  active: boolean;

  @Prop()
  // db에 저장한 시간 (ms timestamp)
  ts: number;
}

export const TraitSchema = SchemaFactory.createForClass(Trait);
