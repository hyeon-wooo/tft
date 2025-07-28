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

  @Prop({ type: Number, unique: true })
  season: number;

  @Prop({ type: String })
  name: string;
}

export const SeasonSchema = SchemaFactory.createForClass(Season);
