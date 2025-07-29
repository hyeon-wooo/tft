import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { DefaultDocument } from 'src/common/default.schema';
import { Deck } from 'src/deck/deck.schema';
import { Image } from 'src/image/image.schema';

export type TodayPickDocument = HydratedDocument<TodayPick>;

@Schema()
export class TodayPick extends DefaultDocument {
  @Prop({ type: Types.ObjectId })
  _id: Types.ObjectId;

  @Prop()
  // 기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.
  name: string;

  @Prop()
  // 이름 (한국어)
  nameKo: string;

  @Prop({ type: Types.ObjectId, ref: Image.name, required: false })
  image?: Types.ObjectId | Image;

  @Prop({ type: Types.ObjectId })
  deckId: Types.ObjectId;

  // 표시할 순서. 낮을 수록 먼저 표시.
  @Prop({ type: Number, default: 100 })
  sequence: number;

  // 활성화여부. 덱=active, todaypick=active 인 것만 프론트에 표시함
  @Prop({ type: Boolean, default: true, index: true })
  active: boolean;

  // tft 버전
  @Prop({ index: true })
  gameVersion: string;
}

export const TodayPickSchema = SchemaFactory.createForClass(TodayPick);
