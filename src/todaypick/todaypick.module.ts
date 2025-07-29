import { Module } from '@nestjs/common';
import { TodaypickController } from './todaypick.controller';
import { TodaypickService } from './todaypick.service';
import { TodayPick, TodayPickSchema } from './todaypick.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { DeckModule } from 'src/deck/deck.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TodayPick.name, schema: TodayPickSchema },
    ]),
    DeckModule,
  ],
  controllers: [TodaypickController],
  providers: [TodaypickService],
})
export class TodaypickModule {}
