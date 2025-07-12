import { Module } from '@nestjs/common';
import { BatchService } from './batch.service';
import { RiotModule } from 'src/riot/riot.module';
import { TacticianModule } from 'src/tactician/tactician.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SettingModule } from 'src/setting/setting.module';
import { TraitModule } from 'src/trait/trait.module';
import { ChampModule } from 'src/champ/champ.module';
import { ItemModule } from 'src/item/item.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TacticianModule,
    TraitModule,
    SettingModule,
    RiotModule,
    ChampModule,
    ItemModule,
  ],
  providers: [BatchService],
})
export class BatchModule {}
