import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { Image } from 'src/image/image.schema';

export type ChampDocument = HydratedDocument<Champ>;

@Schema()
export class Champ {
  @Prop({ type: String })
  // 라이엇에서 지정하는 고유ID
  _id: string;

  @Prop()
  // 기본 이름. 지정한 언어가 없거나, 원하는 언어에 대응하는 필드가 없는 경우 사용.
  name: string;

  @Prop()
  // 이름 (한국어)
  nameKo: string;

  @Prop()
  // 코스트와 동일해보임
  tier: number;

  @Prop({ default: true })
  // 실제 챔피언인지 아니면 미니언이나 R-080T처럼 챔피언이 아닌지.
  isRealChamp: boolean;

  // TODO: 이미지들 업로드 + image schema와 연결

  @Prop()
  // 원본 이미지 경로 (ddragon baseurl과 합쳐서 사용. 1:1비율이 아니라서 안쓸듯)
  originalImgPath: string;

  @Prop({ type: String, required: false })
  // 썸네일 이미지 경로 (128 x 128) (s3 baseurl과 합쳐서 사용)
  imgPath?: string;

  @Prop({ type: String, required: false })
  // 썸네일 이미지 경로 (64 x 64) (s3 baseurl과 합쳐서 사용)
  imgPath64?: string;

  @Prop({ index: true })
  // 시즌번호 (14, 15 등)
  season: number;

  @Prop()
  // db에 저장한 시간 (ms timestamp)
  ts: number;

  @Prop({ type: Types.ObjectId, ref: 'Image', required: false })
  image?: Image;
}

export const ChampSchema = SchemaFactory.createForClass(Champ);
