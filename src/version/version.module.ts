import { Global, Module } from '@nestjs/common';
import { VersionController } from './version.controller';
import { VersionService } from './version.service';
import { MongooseModule } from '@nestjs/mongoose';
import { PatchVersion, PatchVersionSchema } from './version.schema';
import { GameSet, GameSetSchema } from './gameset/gameset.schema';
import { Season, SeasonSchema } from './season/season.schema';
import { SeasonService } from './season/season.service';
import { GameSetService } from './gameset/gameset.service';

// 패치버전, 시즌, 세트 등 TFT 버전 관련 모듈
@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PatchVersion.name, schema: PatchVersionSchema },
      { name: Season.name, schema: SeasonSchema },
      { name: GameSet.name, schema: GameSetSchema },
    ]),
  ],
  controllers: [VersionController],
  providers: [VersionService, SeasonService, GameSetService],
  exports: [VersionService, SeasonService, GameSetService],
})
export class VersionModule {}
