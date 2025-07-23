import { Injectable } from '@nestjs/common';
import { GameSet } from './gameset.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class GameSetService {
  constructor(
    @InjectModel(GameSet.name)
    private model: Model<GameSet>,
  ) {}
}
