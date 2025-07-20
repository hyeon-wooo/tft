import { Module } from '@nestjs/common';
import { SummonerController } from './summoner.controller';
import { SummonerService } from './summoner.service';
import { Summoner, SummonerSchema } from './summoner.schema';
import { RiotModule } from 'src/riot/riot.module';
import { MongooseModule } from '@nestjs/mongoose';
import {
  LeagueEntry,
  LeagueEntrySchema,
} from './league/summoner-league.schema';
import { SummonerLeagueService } from './league/summoner-league.service';
import { MatchModule } from 'src/match/match.module';
import {
  LeagueHistory,
  LeagueHistorySchema,
} from './league-history/league-history.schema';
import { LeagueHistoryService } from './league-history/league-history.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Summoner.name, schema: SummonerSchema },
      { name: LeagueEntry.name, schema: LeagueEntrySchema },
      { name: LeagueHistory.name, schema: LeagueHistorySchema },
    ]),
    MatchModule,
  ],
  controllers: [SummonerController],
  providers: [SummonerService, SummonerLeagueService, LeagueHistoryService],
  exports: [SummonerService, SummonerLeagueService, LeagueHistoryService],
})
export class SummonerModule {}
