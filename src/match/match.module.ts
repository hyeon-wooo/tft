import { Module } from '@nestjs/common';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';
import { MatchParticipantService } from './participant/match-participant.service';

import { Match, MatchSchema } from './match.schema';
import {
  MatchParticipant,
  MatchParticipantSchema,
} from './participant/match-participant.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { TacticianModule } from 'src/tactician/tactician.module';
import { VersionModule } from 'src/version/version.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Match.name, schema: MatchSchema }]),
    MongooseModule.forFeature([
      { name: MatchParticipant.name, schema: MatchParticipantSchema },
    ]),
    TacticianModule,
    VersionModule,
  ],
  controllers: [MatchController],
  providers: [MatchService, MatchParticipantService],
  exports: [MatchService, MatchParticipantService],
})
export class MatchModule {}
