import { Module } from '@nestjs/common';
import { TraitController } from './trait.controller';
import { TraitService } from './trait.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Trait, TraitSchema } from './trait.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Trait.name, schema: TraitSchema }]),
  ],
  controllers: [TraitController],
  providers: [TraitService],
  exports: [TraitService],
})
export class TraitModule {}
