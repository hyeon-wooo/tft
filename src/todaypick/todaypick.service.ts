import { Injectable } from '@nestjs/common';
import { TodayPick } from './todaypick.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { DefaultObjectService } from 'src/common/default.service';

@Injectable()
export class TodaypickService extends DefaultObjectService<TodayPick> {
  constructor(@InjectModel(TodayPick.name) model: Model<TodayPick>) {
    super(model);
  }

  async connectImage(id: string | Types.ObjectId, imageId: string) {
    const updated = await this.model.findByIdAndUpdate(
      new Types.ObjectId(id),
      { image: new Types.ObjectId(imageId) },
      { new: true },
    );
    return updated;
  }
}
