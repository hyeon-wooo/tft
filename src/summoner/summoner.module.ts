import { Module } from '@nestjs/common';
import { SummonerController } from './summoner.controller';
import { SummonerService } from './summoner.service';
import { Summoner, SummonerSchema } from './summoner.schema';
import { RiotModule } from 'src/riot/riot.module';
import { MongooseModule } from '@nestjs/mongoose';
import { MatchModule } from 'src/match/match.module';
import {
  LeagueHistory,
  LeagueHistorySchema,
} from './league-history/league-history.schema';
import { LeagueHistoryService } from './league-history/league-history.service';
import {
  TierHistory,
  TierHistorySchema,
} from './tier-history/tier-history.schema';
import { TierHistoryService } from './tier-history/tier-history.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Summoner.name, schema: SummonerSchema },
      { name: TierHistory.name, schema: TierHistorySchema },
      { name: LeagueHistory.name, schema: LeagueHistorySchema },
    ]),
    MatchModule,
  ],
  controllers: [SummonerController],
  providers: [SummonerService, TierHistoryService, LeagueHistoryService],
  exports: [SummonerService, TierHistoryService, LeagueHistoryService],
})
export class SummonerModule {}
