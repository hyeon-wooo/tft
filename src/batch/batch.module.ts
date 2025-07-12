import { Module } from '@nestjs/common';
import { BatchService } from './batch.service';
import { RiotModule } from 'src/riot/riot.module';
import { TacticianModule } from 'src/tactician/tactician.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SettingModule } from 'src/setting/setting.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TacticianModule,
    SettingModule,
    RiotModule,
  ],
  providers: [BatchService],
})
export class BatchModule {}
