import { Module } from '@nestjs/common';
import { AugmentController } from './augment.controller';
import { AugmentService } from './augment.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Augment, AugmentSchema } from './augment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Augment.name, schema: AugmentSchema }]),
  ],
  controllers: [AugmentController],
  providers: [AugmentService],
  exports: [AugmentService],
})
export class AugmentModule {}
