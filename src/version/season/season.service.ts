import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { Season } from './season.schema';
import { InjectModel } from '@nestjs/mongoose';
import { DefaultObjectService } from 'src/common/default.service';

@Injectable()
export class SeasonService extends DefaultObjectService<Season> {
  constructor(
    @InjectModel(Season.name)
    model: Model<Season>,
  ) {
    super(model);
  }
}
