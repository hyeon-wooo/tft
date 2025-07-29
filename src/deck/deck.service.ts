import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Deck, DeckDocument, DeckStats } from './deck.schema';
import { Model } from 'mongoose';
import { DefaultObjectService } from 'src/common/default.service';
import { DeckListItemStatDTO } from './dto/deck.dto';

@Injectable()
export class DeckService extends DefaultObjectService<Deck> {
  constructor(@InjectModel(Deck.name) model: Model<Deck>) {
    super(model);
  }
}
