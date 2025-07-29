import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { RiotModule } from './riot/riot.module';
import { SettingModule } from './setting/setting.module';
import { TacticianModule } from './tactician/tactician.module';
import { BatchModule } from './batch/batch.module';
import { TraitModule } from './trait/trait.module';
import { ChampModule } from './champ/champ.module';
import { ItemModule } from './item/item.module';
import { ImageModule } from './image/image.module';
import { SummonerModule } from './summoner/summoner.module';
import { RankingModule } from './ranking/ranking.module';
import { MatchModule } from './match/match.module';
import { VersionModule } from './version/version.module';
import { DeckModule } from './deck/deck.module';
import { AugmentModule } from './augment/augment.module';
import { PatchnoteModule } from './patchnote/patchnote.module';
import { SeasonModule } from './season/season.module';
import { TodaypickModule } from './todaypick/todaypick.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get('MONGO_URL'),
        user: configService.get('MONGO_USER'),
        pass: configService.get('MONGO_PW'),
        dbName: 'brosgg',
        authSource: 'brosgg',
      }),
      inject: [ConfigService],
    }),
    RiotModule,
    SettingModule,
    TacticianModule,
    BatchModule,
    TraitModule,
    ChampModule,
    ItemModule,
    ImageModule,
    SummonerModule,
    RankingModule,
    MatchModule,
    VersionModule,
    DeckModule,
    AugmentModule,
    PatchnoteModule,
    SeasonModule,
    TodaypickModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
