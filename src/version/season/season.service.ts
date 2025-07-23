import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { Season } from './season.schema';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class SeasonService {
  constructor(
    @InjectModel(Season.name)
    private model: Model<Season>,
  ) {}
}
