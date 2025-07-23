import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type GameSetDocument = HydratedDocument<GameSet>;

@Schema()
export class GameSet {
  @Prop({ type: Types.ObjectId })
  _id: string;

  @Prop({ type: String, required: false })
  memo?: string;

  @Prop({ type: Number })
  setNumber: number;

  // 릴리즈된 패치 버전
  @Prop({ type: String })
  releaseVersion: string;

  // 릴리즈 일시 (timestamp)
  @Prop({ type: Number })
  releaseTs: number;
}

export const GameSetSchema = SchemaFactory.createForClass(GameSet);
