import { Global, Module } from '@nestjs/common';
import { RiotController } from './riot.controller';
import { RiotService } from './riot.service';
import { RiotClientService } from './riot-client.service';
import { SettingModule } from 'src/setting/setting.module';

@Global()
@Module({
  imports: [SettingModule],
  controllers: [RiotController],
  providers: [RiotService, RiotClientService],
  exports: [RiotService],
})
export class RiotModule {}
