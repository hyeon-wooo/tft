import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { DefaultDocument } from 'src/common/default.schema';

export type SeasonDocument = HydratedDocument<Season>;

@Schema()
export class Season extends DefaultDocument {
  @Prop({ type: Types.ObjectId })
  _id: string;

  @Prop({ type: String, required: false })
  memo?: string;

  @Prop({ type: Number })
  season: number;

  // 릴리즈된 패치 버전
  @Prop({ type: String })
  releaseVersion: string;

  // 릴리즈된 게임 버전
  @Prop({ type: String })
  releaseGameVersion: string;

  // 릴리즈 일시 (timestamp)
  @Prop({ type: Number })
  releaseTs: number;
}

export const SeasonSchema = SchemaFactory.createForClass(Season);
