import { forwardRef, Module } from '@nestjs/common';
import { DeckController } from './deck.controller';
import { DeckService } from './deck.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Deck, DeckSchema } from './deck.schema';
import { ChampModule } from 'src/champ/champ.module';
import { ItemModule } from 'src/item/item.module';
import { AugmentModule } from 'src/augment/augment.module';
import { TraitModule } from 'src/trait/trait.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Deck.name, schema: DeckSchema }]),
    forwardRef(() => ChampModule),
    ItemModule,
    AugmentModule,
    TraitModule,
  ],
  controllers: [DeckController],
  providers: [DeckService],
  exports: [DeckService],
})
export class DeckModule {}
