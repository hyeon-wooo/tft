import { Module } from '@nestjs/common';
import { BatchService } from './batch.service';
import { RiotModule } from 'src/riot/riot.module';
import { TacticianModule } from 'src/tactician/tactician.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SettingModule } from 'src/setting/setting.module';
import { TraitModule } from 'src/trait/trait.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TacticianModule,
    TraitModule,
    SettingModule,
    RiotModule,
  ],
  providers: [BatchService],
})
export class BatchModule {}
