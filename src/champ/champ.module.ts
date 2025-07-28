import { forwardRef, Module } from '@nestjs/common';
import { ChampController } from './champ.controller';
import { ChampService } from './champ.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Champ, ChampSchema } from './champ.schema';
import { DeckModule } from 'src/deck/deck.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Champ.name, schema: ChampSchema }]),
    forwardRef(() => DeckModule),
  ],
  controllers: [ChampController],
  providers: [ChampService],
  exports: [ChampService],
})
export class ChampModule {}
