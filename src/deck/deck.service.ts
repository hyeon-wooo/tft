import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Deck, DeckDocument } from './deck.schema';
import { Model } from 'mongoose';

@Injectable()
export class DeckService {
  constructor(@InjectModel(Deck.name) private model: Model<DeckDocument>) {}
}
