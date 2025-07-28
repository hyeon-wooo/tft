import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { EItemKind } from './item.enum';
import { Image } from 'src/image/image.schema';
import { DefaultDocument } from 'src/common/default.schema';

export type ItemDocument = HydratedDocument<Item>;

@Schema()
export class Item extends DefaultDocument {
  @Prop({ type: Types.ObjectId })
  _id: string;

  @Prop({ required: false })
  riotId?: string;

  @Prop({ type: String, enum: EItemKind, default: EItemKind.UNKNOWN })
  kind: EItemKind;

  @Prop()
  // 기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.
  name: string;

  @Prop()
  // 이름 (한국어)
  nameKo: string;

  @Prop()
  // 원본 이미지 경로 (ddragon baseurl과 합쳐서 사용. 1:1비율이 아니라서 안쓸듯)
  originalImgPath: string;

  @Prop({ type: Boolean, default: true })
  // 활성화 여부 (활성화된 아이템만 다룸)
  active?: boolean;

  // @Prop({ index: true })
  // // 시즌번호 (14, 15 등)
  // season: number;

  // @Prop()
  // // db에 저장한 시간 (ms timestamp)
  // ts: number;

  // @Prop({ type: Types.ObjectId, ref: 'Image', required: false })
  // image?: Image;

  // 설명
  @Prop({ type: [String], required: false })
  descriptions?: string[];

  // 효과
  @Prop({ type: [String], required: false })
  effects?: string[];

  // 조합에 필요한 아이템들의 riot id 배열. 다음버전 아이템 정보를 자동 업데이트할 때 사용.
  @Prop({ type: [String], required: false })
  subItemRiotIds?: string[];

  @Prop({ index: true })
  // tft 버전 (ddragon에서 불러올 때 사용한 버전에서 X.Y 부분)
  gameVersion: string;
}

export const ItemSchema = SchemaFactory.createForClass(Item);
