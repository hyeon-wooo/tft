import { Module } from '@nestjs/common';
import { TacticianController } from './tactician.controller';
import { TacticianService } from './tactician.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Tactician, TacticianSchema } from './tactician.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Tactician.name, schema: TacticianSchema },
    ]),
  ],
  controllers: [TacticianController],
  providers: [TacticianService],
  exports: [TacticianService],
})
export class TacticianModule {}
