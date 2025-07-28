import { Prop } from '@nestjs/mongoose';

export class DefaultDocument {
  @Prop({ type: Number, select: false })
  __v: number;
}
