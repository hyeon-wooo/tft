import { Module } from '@nestjs/common';
import { BatchService } from './batch.service';
import { RiotModule } from 'src/riot/riot.module';
import { TacticianModule } from 'src/tactician/tactician.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SettingModule } from 'src/setting/setting.module';
import { TraitModule } from 'src/trait/trait.module';
import { ChampModule } from 'src/champ/champ.module';
import { ItemModule } from 'src/item/item.module';
import { SummonerModule } from 'src/summoner/summoner.module';
import { RankingModule } from 'src/ranking/ranking.module';
import { AugmentModule } from 'src/augment/augment.module';
import { VersionModule } from 'src/version/version.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TacticianModule,
    TraitModule,
    SettingModule,
    RiotModule,
    ChampModule,
    ItemModule,
    SummonerModule,
    RankingModule,
    AugmentModule,
    VersionModule,
  ],
  providers: [BatchService],
})
export class BatchModule {}
